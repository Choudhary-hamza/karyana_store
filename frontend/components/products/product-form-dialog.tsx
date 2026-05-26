"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Loader2, AlertTriangle } from "lucide-react"

import { productSchema, type ProductInput } from "@/lib/schemas/product"
import { api, ApiError } from "@/lib/api"
import type { Product } from "@/lib/types/product"
import type { Supplier } from "@/lib/types/supplier"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const UNITS = ["piece", "kg", "gram", "litre", "ml", "packet", "bottle", "dozen", "carton"] as const

const EMPTY_DEFAULTS: ProductInput = {
  name: "",
  category: "",
  brand: "",
  purchasePrice: 0,
  salePrice: 0,
  stockQuantity: 0,
  unit: "piece",
  barcode: "",
  expiryDate: "",
  supplierRef: null,
}

interface ProductFormDialogProps {
  mode: "create" | "edit"
  open: boolean
  onOpenChange: (open: boolean) => void
  product?: Product
  categories?: string[]
}

export function ProductFormDialog({
  mode,
  open,
  onOpenChange,
  product,
  categories = [],
}: ProductFormDialogProps) {
  const router = useRouter()
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [suppliersLoading, setSuppliersLoading] = useState(false)

  const form = useForm<ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: EMPTY_DEFAULTS,
  })

  const salePrice = form.watch("salePrice")
  const purchasePrice = form.watch("purchasePrice")
  const showPriceWarning =
    typeof salePrice === "number" &&
    typeof purchasePrice === "number" &&
    salePrice >= 0 &&
    purchasePrice > 0 &&
    salePrice < purchasePrice

  useEffect(() => {
    if (!open) return

    setSuppliersLoading(true)
    api
      .get<Supplier[]>("/suppliers")
      .then(setSuppliers)
      .catch(() => {})
      .finally(() => setSuppliersLoading(false))

    if (mode === "edit" && product) {
      form.reset({
        name: product.name,
        category: product.category,
        brand: product.brand ?? "",
        purchasePrice: product.purchasePrice,
        salePrice: product.salePrice,
        stockQuantity: product.stockQuantity,
        unit: product.unit,
        barcode: product.barcode ?? "",
        expiryDate: product.expiryDate ? product.expiryDate.split("T")[0] : "",
        supplierRef: typeof product.supplierRef === "string" ? product.supplierRef : null,
      })
    } else {
      form.reset(EMPTY_DEFAULTS)
    }
  }, [open, mode, product, form])

  async function onSubmit(data: ProductInput) {
    try {
      if (mode === "create") {
        const payload = {
          ...data,
          brand: data.brand || undefined,
          barcode: data.barcode || undefined,
          expiryDate: data.expiryDate || undefined,
          supplierRef: data.supplierRef || null,
        }
        await api.post("/products/create", payload)
        toast.success("Product created")
      } else {
        const dirty = form.formState.dirtyFields
        const update: Record<string, unknown> = {}
        for (const key of Object.keys(dirty) as (keyof ProductInput)[]) {
          if (!dirty[key]) continue
          const val = data[key]
          if (key === "expiryDate") {
            update[key] = val === "" ? null : val
          } else {
            update[key] = val
          }
        }
        await api.put(`/products/update/${product!._id}`, update)
        toast.success("Product updated")
      }
      onOpenChange(false)
      router.refresh()
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 409) {
        form.setError("barcode", { message: "Barcode already exists in your shop" })
        toast.error("Duplicate barcode — already used by another product.")
      } else {
        toast.error(err instanceof ApiError ? err.message : "Something went wrong.")
      }
    }
  }

  const { isSubmitting, isDirty } = form.formState

  return (
    <Dialog open={open} onOpenChange={(isOpen) => onOpenChange(isOpen)}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "New Product" : "Edit Product"}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Product name" maxLength={100} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. Beverages"
                        list="product-form-categories"
                        {...field}
                      />
                    </FormControl>
                    {categories.length > 0 && (
                      <datalist id="product-form-categories">
                        {categories.map((c) => (
                          <option key={c} value={c} />
                        ))}
                      </datalist>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="brand"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Brand</FormLabel>
                    <FormControl>
                      <Input placeholder="Brand (optional)" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="unit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unit</FormLabel>
                    <Select value={field.value} onValueChange={(v) => { if (v) field.onChange(v) }}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select unit" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {UNITS.map((u) => (
                          <SelectItem key={u} value={u}>
                            {u}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="purchasePrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Purchase Price</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        step="0.01"
                        placeholder="0"
                        value={field.value}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="salePrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sale Price</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        step="0.01"
                        placeholder="0"
                        value={field.value}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      />
                    </FormControl>
                    {showPriceWarning && (
                      <p className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-500">
                        <AlertTriangle className="size-3" />
                        Sale price is below purchase price
                      </p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="stockQuantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stock Quantity</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        step="1"
                        placeholder="0"
                        value={field.value}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="barcode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Barcode</FormLabel>
                    <FormControl>
                      <Input placeholder="Barcode (optional)" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="expiryDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Expiry Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="supplierRef"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Supplier</FormLabel>
                    {suppliersLoading ? (
                      <Skeleton className="h-8 w-full rounded-lg" />
                    ) : (
                      <Select
                        value={field.value ?? "none"}
                        onValueChange={(v) => field.onChange(v === "none" ? null : v)}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="No supplier" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="none">No supplier</SelectItem>
                          {suppliers.map((s) => (
                            <SelectItem key={s._id} value={s._id}>
                              {s.name}
                              {s.companyName ? ` — ${s.companyName}` : ""}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter>
              <Button
                type="submit"
                disabled={isSubmitting || (mode === "edit" && !isDirty)}
                className="bg-brand text-brand-on hover:bg-brand-hover"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Saving…
                  </>
                ) : mode === "create" ? (
                  "Create Product"
                ) : (
                  "Save Changes"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
