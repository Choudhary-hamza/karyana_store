"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { ShoppingCart, Search, Plus, Minus, Trash2, Package, Loader2 } from "lucide-react"
import Link from "next/link"

import { api, ApiError } from "@/lib/api"
import { formatPKR } from "@/lib/format"
import type { Product } from "@/lib/types/product"
import type { CustomerKhata } from "@/lib/types/customer"
import type { Sale } from "@/lib/types/sale"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { SaleReceiptDialog } from "./sale-receipt-dialog"

interface CartItem {
  product: Product
  quantity: number
}

type PaymentMethod = "cash" | "online" | "credit"

interface NewSaleClientProps {
  products: Product[]
  customers: CustomerKhata[]
  shopName: string
}

export function NewSaleClient({ products, customers, shopName }: NewSaleClientProps) {
  const router = useRouter()
  const [cart, setCart] = useState<CartItem[]>([])
  const [search, setSearch] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash")
  const [customerId, setCustomerId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [receiptSale, setReceiptSale] = useState<Sale | null>(null)
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false)

  const filteredProducts = useMemo(() => {
    if (!search.trim()) return products
    const q = search.toLowerCase()
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.brand ?? "").toLowerCase().includes(q) ||
        (p.barcode ?? "").toLowerCase().includes(q)
    )
  }, [products, search])

  const subtotal = cart.reduce((sum, item) => sum + item.product.salePrice * item.quantity, 0)
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)

  function addToCart(product: Product) {
    if (product.stockQuantity === 0) return
    setCart((prev) => {
      const existing = prev.find((i) => i.product._id === product._id)
      if (existing) {
        if (existing.quantity >= product.stockQuantity) return prev
        return prev.map((i) =>
          i.product._id === product._id ? { ...i, quantity: i.quantity + 1 } : i
        )
      }
      return [...prev, { product, quantity: 1 }]
    })
  }

  function setQuantity(productId: string, qty: number) {
    setCart((prev) =>
      prev.map((item) => {
        if (item.product._id !== productId) return item
        const clamped = Math.max(1, Math.min(qty, item.product.stockQuantity))
        return { ...item, quantity: clamped }
      })
    )
  }

  function removeFromCart(productId: string) {
    setCart((prev) => prev.filter((i) => i.product._id !== productId))
  }

  function clearCart() {
    setCart([])
    setPaymentMethod("cash")
    setCustomerId(null)
    setClearConfirmOpen(false)
  }

  const canSubmit = cart.length > 0 && !(paymentMethod === "credit" && !customerId)

  async function handleSubmit() {
    if (!canSubmit || submitting) return
    setSubmitting(true)
    try {
      const payload = {
        items: cart.map((i) => ({ productRef: i.product._id, quantity: i.quantity })),
        paymentMethod,
        isCreditSale: paymentMethod === "credit",
        customerRef: paymentMethod === "credit" ? customerId : null,
      }
      const sale = await api.post<Sale>("/sales/create", payload)
      toast.success(`Sale recorded — ${formatPKR(sale.totalAmount)}`)
      setCart([])
      setCustomerId(null)
      setPaymentMethod("cash")
      setReceiptSale(sale)
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 409) {
        toast.error(err.message)
      } else {
        toast.error(err instanceof ApiError ? err.message : "Something went wrong.")
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
        {/* Left column: product picker + cart */}
        <div className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <Input
              className="pl-8"
              placeholder="Search by name, brand, or barcode…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Product grid */}
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-default py-10 gap-2 text-center">
              <Package className="size-8 text-muted" />
              <p className="text-sm text-muted">No products match your search</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-72 overflow-y-auto pr-1">
              {filteredProducts.map((product) => {
                const inCart = cart.find((i) => i.product._id === product._id)
                const outOfStock = product.stockQuantity === 0
                return (
                  <button
                    key={product._id}
                    onClick={() => addToCart(product)}
                    disabled={outOfStock}
                    className={[
                      "relative flex flex-col gap-1 rounded-xl border p-3 text-left text-sm transition-colors",
                      outOfStock
                        ? "border-default bg-subtle opacity-50 cursor-not-allowed"
                        : inCart
                        ? "border-brand bg-brand-dim cursor-pointer"
                        : "border-default bg-card hover:border-brand hover:bg-brand-dim cursor-pointer",
                    ].join(" ")}
                  >
                    <span className="font-medium text-primary line-clamp-1">{product.name}</span>
                    {product.brand && (
                      <span className="text-xs text-muted">{product.brand}</span>
                    )}
                    <span className="font-mono text-brand font-medium">
                      {formatPKR(product.salePrice)}
                    </span>
                    <span className="text-xs text-secondary">
                      {outOfStock ? "Out of stock" : `${product.stockQuantity} in stock`}
                    </span>
                    {inCart && (
                      <span className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-brand text-brand-on text-xs font-bold">
                        {inCart.quantity}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          )}

          {/* Cart table */}
          {cart.length > 0 ? (
            <div className="rounded-xl border border-default overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-default bg-subtle">
                    <th className="text-left px-4 py-2.5 font-medium text-muted">Product</th>
                    <th className="text-right px-4 py-2.5 font-medium text-muted">Unit Price</th>
                    <th className="text-center px-3 py-2.5 font-medium text-muted">Qty</th>
                    <th className="text-right px-4 py-2.5 font-medium text-muted">Subtotal</th>
                    <th className="px-3 py-2.5" />
                  </tr>
                </thead>
                <tbody>
                  {cart.map((item) => {
                    const atMax = item.quantity >= item.product.stockQuantity
                    return (
                      <tr key={item.product._id} className="border-b border-default last:border-0">
                        <td className="px-4 py-2.5">
                          <div className="font-medium text-primary">{item.product.name}</div>
                          {atMax && (
                            <div className="text-xs text-warning">Max stock reached</div>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-secondary">
                          {formatPKR(item.product.salePrice)}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => setQuantity(item.product._id, item.quantity - 1)}
                              className="flex h-6 w-6 items-center justify-center rounded-md border border-default hover:bg-muted transition-colors"
                            >
                              <Minus className="size-3" />
                            </button>
                            <span className="w-8 text-center font-mono text-sm">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => setQuantity(item.product._id, item.quantity + 1)}
                              disabled={atMax}
                              className="flex h-6 w-6 items-center justify-center rounded-md border border-default hover:bg-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              <Plus className="size-3" />
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-primary">
                          {formatPKR(item.product.salePrice * item.quantity)}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <button
                            onClick={() => removeFromCart(item.product._id)}
                            className="flex h-6 w-6 items-center justify-center rounded-md text-muted hover:bg-danger-dim hover:text-danger transition-colors"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-default py-10 gap-2 text-center">
              <ShoppingCart className="size-8 text-muted" />
              <p className="text-sm text-muted">Cart is empty — click a product to add it</p>
            </div>
          )}
        </div>

        {/* Right column: totals + payment panel */}
        <div className="lg:sticky lg:top-20">
          <Card>
            <CardHeader className="border-b border-default">
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5 pt-4">
              {/* Totals */}
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">Items</span>
                  <span className="font-mono text-primary">{totalItems}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Subtotal</span>
                  <span className="font-mono text-primary">{formatPKR(subtotal)}</span>
                </div>
                <div className="flex justify-between border-t border-default pt-2 mt-1">
                  <span className="font-medium text-primary">Total</span>
                  <span className="font-mono font-semibold text-base text-primary">
                    {formatPKR(subtotal)}
                  </span>
                </div>
              </div>

              {/* Payment method */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-primary">Payment Method</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["cash", "online", "credit"] as const).map((method) => (
                    <button
                      key={method}
                      onClick={() => {
                        setPaymentMethod(method)
                        if (method !== "credit") setCustomerId(null)
                      }}
                      className={[
                        "rounded-lg border py-1.5 text-sm font-medium capitalize transition-colors",
                        paymentMethod === method
                          ? "border-brand bg-brand-dim text-brand"
                          : "border-default bg-card text-secondary hover:bg-subtle",
                      ].join(" ")}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              {/* Customer select (credit only) */}
              {paymentMethod === "credit" && (
                <div className="space-y-1.5">
                  <p className="text-sm font-medium text-primary">Customer</p>
                  {customers.length === 0 ? (
                    <p className="text-sm text-muted">
                      No customers yet.{" "}
                      <Link href="/customers" className="text-brand underline underline-offset-2">
                        Add a customer first →
                      </Link>
                    </p>
                  ) : (
                    <Select
                      value={customerId ?? "none"}
                      onValueChange={(v) => setCustomerId(!v || v === "none" ? null : v)}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select customer…" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Select customer…</SelectItem>
                        {customers.map((c) => (
                          <SelectItem key={c._id} value={c._id}>
                            {c.customerName}
                            {c.totalDue > 0 ? ` — owes ${formatPKR(c.totalDue)}` : ""}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              )}

              {/* Record Sale */}
              <Button
                onClick={handleSubmit}
                disabled={!canSubmit || submitting}
                className="w-full bg-brand text-brand-on hover:bg-brand-hover"
                size="lg"
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Recording…
                  </>
                ) : (
                  "Record Sale"
                )}
              </Button>

              {/* Clear cart */}
              {cart.length > 0 && (
                <Button
                  variant="ghost"
                  onClick={() => setClearConfirmOpen(true)}
                  className="w-full text-danger hover:text-danger hover:bg-danger-dim"
                >
                  Clear cart
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {receiptSale && (
        <SaleReceiptDialog
          sale={receiptSale}
          shopName={shopName}
          open={true}
          onOpenChange={(open) => {
            if (!open) {
              setReceiptSale(null)
              router.refresh()
            }
          }}
        />
      )}

      <Dialog open={clearConfirmOpen} onOpenChange={setClearConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clear cart?</DialogTitle>
            <DialogDescription>
              This will remove all {cart.length} item{cart.length !== 1 ? "s" : ""} from the cart.
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setClearConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={clearCart}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Clear cart
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
