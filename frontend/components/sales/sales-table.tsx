"use client"

import { useState } from "react"
import Link from "next/link"
import { Receipt, MoreHorizontal } from "lucide-react"

import { formatDateTime, formatPKR } from "@/lib/format"
import type { Sale, PopulatedCustomerRef } from "@/lib/types/sale"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { EmptyState } from "@/components/shell/empty-state"
import { SaleReceiptDialog } from "./sale-receipt-dialog"

interface SalesTableProps {
  sales: Sale[]
  shopName: string
}

const PAYMENT_STYLE: Record<string, string> = {
  cash: "bg-success-dim text-success",
  online: "bg-info-dim text-info",
  credit: "bg-warning-dim text-warning",
}

function resolveCustomerName(ref: Sale["customerRef"]): string {
  if (!ref) return "—"
  if (typeof ref === "string") return "—"
  return (ref as PopulatedCustomerRef).customerName || "—"
}

export function SalesTable({ sales, shopName }: SalesTableProps) {
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null)

  if (sales.length === 0) {
    return (
      <EmptyState
        icon={Receipt}
        title="No sales yet"
        description="Record your first sale to see it here."
        action={
          <Link href="/sales/new" className="text-sm text-brand font-medium hover:underline">
            Record your first sale →
          </Link>
        }
      />
    )
  }

  return (
    <>
      <div className="rounded-xl border border-default overflow-hidden overflow-x-auto">
        <table className="w-full text-sm min-w-160">
          <thead>
            <tr className="border-b border-default bg-subtle">
              <th className="text-left px-4 py-3 font-medium text-muted">Date</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Customer</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Items</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Payment</th>
              <th className="text-right px-4 py-3 font-medium text-muted">Total</th>
              <th className="text-right px-4 py-3 font-medium text-muted">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sales.map((sale) => {
              const itemCount = sale.items.length
              const preview = sale.items
                .slice(0, 3)
                .map((i) => i.productName)
                .join(", ")
              const tooltip = itemCount > 3 ? `${preview}, and ${itemCount - 3} more` : preview

              return (
                <tr
                  key={sale._id}
                  className="border-b border-default last:border-0 hover:bg-subtle transition-colors cursor-pointer"
                  onClick={() => setSelectedSale(sale)}
                >
                  <td className="px-4 py-3 text-secondary whitespace-nowrap">
                    {formatDateTime(sale.saleDate ?? sale.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-secondary">
                    {resolveCustomerName(sale.customerRef)}
                  </td>
                  <td className="px-4 py-3 text-secondary">
                    <span
                      title={tooltip}
                      className="cursor-help decoration-dotted underline-offset-2 hover:underline"
                    >
                      {itemCount} {itemCount === 1 ? "item" : "items"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={[
                        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
                        PAYMENT_STYLE[sale.paymentMethod] ?? "",
                      ].join(" ")}
                    >
                      {sale.paymentMethod}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-primary">
                    {formatPKR(sale.totalAmount)}
                  </td>
                  <td
                    className="px-4 py-3 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <DropdownMenu>
                      <DropdownMenuTrigger className="inline-flex h-7 w-7 items-center justify-center rounded-md hover:bg-muted transition-colors focus:outline-none">
                        <MoreHorizontal className="size-4 text-secondary" />
                        <span className="sr-only">Open menu</span>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setSelectedSale(sale)}>
                          <Receipt className="size-4" />
                          View Receipt
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {selectedSale && (
        <SaleReceiptDialog
          sale={selectedSale}
          shopName={shopName}
          open={!!selectedSale}
          onOpenChange={(open) => {
            if (!open) setSelectedSale(null)
          }}
        />
      )}
    </>
  )
}
