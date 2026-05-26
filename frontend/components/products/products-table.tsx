"use client"

import { useRouter } from "next/navigation"
import { Package, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { formatPKR } from "@/lib/format"
import type { Product } from "@/lib/types/product"
import { useProductDialogs } from "@/hooks/use-product-dialogs"
import { EmptyState } from "@/components/shell/empty-state"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ProductFormDialog } from "./product-form-dialog"
import { DeleteProductDialog } from "./delete-product-dialog"

interface ProductsTableProps {
  products: Product[]
}

export function ProductsTable({ products }: ProductsTableProps) {
  const router = useRouter()
  const dialogs = useProductDialogs()

  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))]

  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-default">
        <EmptyState
          icon={Package}
          title="No products match your filters"
          description="Try adjusting your search or filters."
          action={
            <button
              onClick={() => router.push("?")}
              className="text-sm text-brand hover:underline"
            >
              Clear filters
            </button>
          }
        />
      </div>
    )
  }

  return (
    <>
      <div className="rounded-xl border border-default overflow-hidden overflow-x-auto">
        <table className="w-full text-sm min-w-200">
          <thead>
            <tr className="border-b border-default bg-subtle">
              <th className="text-left px-4 py-3 font-medium text-muted">Name</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Category</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Brand</th>
              <th className="text-right px-4 py-3 font-medium text-muted">Stock</th>
              <th className="text-right px-4 py-3 font-medium text-muted">Sale Price</th>
              <th className="text-right px-4 py-3 font-medium text-muted">Purchase Price</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Barcode</th>
              <th className="text-right px-4 py-3 font-medium text-muted">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr
                key={product._id}
                className="border-b border-default last:border-0 hover:bg-subtle transition-colors"
              >
                <td className="px-4 py-3 font-medium text-primary">{product.name}</td>
                <td className="px-4 py-3 text-secondary">{product.category || "—"}</td>
                <td className="px-4 py-3 text-secondary">{product.brand || "—"}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <span className="font-mono text-primary">{product.stockQuantity}</span>
                    {product.stockQuantity === 0 ? (
                      <span className="rounded-full px-2 py-0.5 text-xs font-medium bg-danger-dim text-danger">
                        Out
                      </span>
                    ) : product.stockQuantity < 5 ? (
                      <span className="rounded-full px-2 py-0.5 text-xs font-medium bg-warning-dim text-warning">
                        Low
                      </span>
                    ) : null}
                  </div>
                </td>
                <td className="px-4 py-3 text-right font-mono text-secondary">
                  {formatPKR(product.salePrice)}
                </td>
                <td className="px-4 py-3 text-right font-mono text-secondary">
                  {formatPKR(product.purchasePrice)}
                </td>
                <td className="px-4 py-3 text-secondary font-mono text-xs">
                  {product.barcode || "—"}
                </td>
                <td className="px-4 py-3 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger className="inline-flex h-7 w-7 items-center justify-center rounded-md hover:bg-subtle transition-colors focus:outline-none">
                      <MoreHorizontal className="size-4 text-secondary" />
                      <span className="sr-only">Open menu</span>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => dialogs.openEdit(product)}>
                        <Pencil className="size-4" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={() => dialogs.openDelete(product)}
                      >
                        <Trash2 className="size-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {dialogs.editing && (
        <ProductFormDialog
          mode="edit"
          open={!!dialogs.editing}
          onOpenChange={(open) => { if (!open) dialogs.closeAll() }}
          product={dialogs.editing}
          categories={categories}
        />
      )}
      {dialogs.deleting && (
        <DeleteProductDialog
          open={!!dialogs.deleting}
          onOpenChange={(open) => { if (!open) dialogs.closeAll() }}
          product={dialogs.deleting}
        />
      )}
    </>
  )
}
