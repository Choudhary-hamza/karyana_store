"use client"

import { Truck, MoreHorizontal, Pencil, Trash2 } from "lucide-react"

import { formatDate } from "@/lib/format"
import type { Supplier } from "@/lib/types/supplier"
import { useSupplierDialogs } from "@/hooks/use-supplier-dialogs"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { EmptyState } from "@/components/shell/empty-state"
import { NewSupplierButton } from "./new-supplier-button"
import { SupplierFormDialog } from "./supplier-form-dialog"
import { DeleteSupplierDialog } from "./delete-supplier-dialog"

interface SuppliersTableProps {
  suppliers: Supplier[]
}

export function SuppliersTable({ suppliers }: SuppliersTableProps) {
  const dialogs = useSupplierDialogs()

  if (suppliers.length === 0) {
    return (
      <EmptyState
        icon={Truck}
        title="No suppliers yet"
        description="Add your first supplier to start tracking distributors."
        action={<NewSupplierButton />}
      />
    )
  }

  return (
    <>
      <div className="rounded-xl border border-default overflow-hidden overflow-x-auto">
        <table className="w-full text-sm min-w-160">
          <thead>
            <tr className="border-b border-default bg-subtle">
              <th className="text-left px-4 py-3 font-medium text-muted">Name</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Company</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Phone</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Address</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Added</th>
              <th className="text-right px-4 py-3 font-medium text-muted">Actions</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.map((supplier) => (
              <tr
                key={supplier._id}
                className="border-b border-default last:border-0 hover:bg-subtle transition-colors"
              >
                <td className="px-4 py-3 font-medium text-primary">{supplier.name}</td>
                <td className="px-4 py-3 text-secondary">
                  {supplier.companyName || "—"}
                </td>
                <td className="px-4 py-3 text-secondary">{supplier.phone}</td>
                <td className="px-4 py-3 text-secondary">
                  {supplier.address || "—"}
                </td>
                <td className="px-4 py-3 text-secondary">
                  {formatDate(supplier.createdAt)}
                </td>
                <td className="px-4 py-3 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger className="inline-flex h-7 w-7 items-center justify-center rounded-md hover:bg-muted transition-colors focus:outline-none">
                      <MoreHorizontal className="size-4 text-secondary" />
                      <span className="sr-only">Open menu</span>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => dialogs.openEdit(supplier)}>
                        <Pencil className="size-4" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={() => dialogs.openDelete(supplier)}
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
        <SupplierFormDialog
          mode="edit"
          open={!!dialogs.editing}
          onOpenChange={(open) => { if (!open) dialogs.closeAll() }}
          supplier={dialogs.editing}
        />
      )}
      {dialogs.deleting && (
        <DeleteSupplierDialog
          open={!!dialogs.deleting}
          onOpenChange={(open) => { if (!open) dialogs.closeAll() }}
          supplier={dialogs.deleting}
        />
      )}
    </>
  )
}
