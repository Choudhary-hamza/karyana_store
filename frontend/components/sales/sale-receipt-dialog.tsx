"use client"

import { Printer } from "lucide-react"

import { formatPKR, formatDateTime } from "@/lib/format"
import type { Sale, PopulatedCustomerRef } from "@/lib/types/sale"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"

interface SaleReceiptDialogProps {
  sale: Sale
  shopName: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

function resolveCustomerName(ref: Sale["customerRef"]): string | null {
  if (!ref) return null
  if (typeof ref === "string") return null
  return (ref as PopulatedCustomerRef).customerName ?? null
}

const PAYMENT_STYLE: Record<string, string> = {
  cash: "bg-success-dim text-success",
  online: "bg-info-dim text-info",
  credit: "bg-warning-dim text-warning",
}

export function SaleReceiptDialog({ sale, shopName, open, onOpenChange }: SaleReceiptDialogProps) {
  const customerName = resolveCustomerName(sale.customerRef)
  const dateStr = formatDateTime(sale.saleDate ?? sale.createdAt)
  const shortId = sale._id.slice(-8).toUpperCase()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[480px]" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle className="text-center text-base">{shopName}</DialogTitle>
          <p className="text-center text-xs text-muted">{dateStr}</p>
          <p className="text-center text-xs text-muted font-mono">#{shortId}</p>
        </DialogHeader>

        {customerName && (
          <p className="text-sm text-secondary">
            <span className="text-muted">Customer:</span> {customerName}
          </p>
        )}

        {/* Items */}
        <div className="rounded-lg border border-default overflow-hidden text-sm">
          <table className="w-full">
            <thead>
              <tr className="border-b border-default bg-subtle">
                <th className="text-left px-3 py-2 font-medium text-muted">Product</th>
                <th className="text-center px-2 py-2 font-medium text-muted">Qty</th>
                <th className="text-right px-3 py-2 font-medium text-muted">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {sale.items.map((item, idx) => (
                <tr key={idx} className="border-b border-default last:border-0">
                  <td className="px-3 py-2">
                    <div className="text-primary">{item.productName}</div>
                    <div className="text-xs text-muted font-mono">
                      {formatPKR(item.unitPrice)} each
                    </div>
                  </td>
                  <td className="px-2 py-2 text-center font-mono text-secondary">
                    {item.quantity}
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-primary">
                    {formatPKR(item.subtotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Total */}
        <div className="flex items-center justify-between border-t border-default pt-2">
          <span className="font-medium text-primary">Total</span>
          <span className="font-mono font-bold text-lg text-primary">
            {formatPKR(sale.totalAmount)}
          </span>
        </div>

        {/* Payment method */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted">Payment:</span>
          <span
            className={[
              "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
              PAYMENT_STYLE[sale.paymentMethod] ?? "",
            ].join(" ")}
          >
            {sale.paymentMethod}
          </span>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => window.print()} className="gap-1.5">
            <Printer className="size-4" />
            Print
          </Button>
          <Button
            onClick={() => onOpenChange(false)}
            className="bg-brand text-brand-on hover:bg-brand-hover"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
