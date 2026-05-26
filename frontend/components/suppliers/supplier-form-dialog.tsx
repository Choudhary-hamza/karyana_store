"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

import { supplierSchema, type SupplierInput } from "@/lib/schemas/supplier"
import { api, ApiError } from "@/lib/api"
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
import { Textarea } from "@/components/ui/textarea"

interface SupplierFormDialogProps {
  mode: "create" | "edit"
  open: boolean
  onOpenChange: (open: boolean) => void
  supplier?: Supplier
}

export function SupplierFormDialog({
  mode,
  open,
  onOpenChange,
  supplier,
}: SupplierFormDialogProps) {
  const router = useRouter()

  const form = useForm<SupplierInput>({
    resolver: zodResolver(supplierSchema),
    defaultValues: {
      name: "",
      phone: "",
      companyName: "",
      address: "",
      notes: "",
    },
  })

  useEffect(() => {
    if (open) {
      if (mode === "edit" && supplier) {
        form.reset({
          name: supplier.name,
          phone: supplier.phone,
          companyName: supplier.companyName ?? "",
          address: supplier.address ?? "",
          notes: supplier.notes ?? "",
        })
      } else {
        form.reset({
          name: "",
          phone: "",
          companyName: "",
          address: "",
          notes: "",
        })
      }
    }
  }, [open, mode, supplier, form])

  async function onSubmit(data: SupplierInput) {
    try {
      if (mode === "create") {
        await api.post("/suppliers/create", data)
        toast.success("Supplier created")
      } else {
        const dirty = form.formState.dirtyFields
        const payload: Partial<SupplierInput> = {}
        for (const key of Object.keys(dirty) as (keyof SupplierInput)[]) {
          if (dirty[key]) (payload as Record<string, unknown>)[key] = data[key]
        }
        await api.put(`/suppliers/update/${supplier!._id}`, payload)
        toast.success("Supplier updated")
      }
      onOpenChange(false)
      router.refresh()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Something went wrong.")
    }
  }

  const { isSubmitting, isDirty } = form.formState

  return (
    <Dialog open={open} onOpenChange={(isOpen) => onOpenChange(isOpen)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "New Supplier" : "Edit Supplier"}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Supplier name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone</FormLabel>
                  <FormControl>
                    <Input type="tel" placeholder="03001234567" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="companyName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Company</FormLabel>
                  <FormControl>
                    <Input placeholder="Company name (optional)" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address</FormLabel>
                  <FormControl>
                    <Input placeholder="Address (optional)" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Notes (optional)" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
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
                  "Create Supplier"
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
