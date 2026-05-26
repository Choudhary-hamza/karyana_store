"use client"

import { Users, MoreHorizontal, PlusCircle, MinusCircle, Pencil, Trash2 } from "lucide-react"

import { formatDate, formatPKR } from "@/lib/format"
import type { CustomerKhata } from "@/lib/types/customer"
import { useCustomerDialogs } from "@/hooks/use-customer-dialogs"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { EmptyState } from "@/components/shell/empty-state"
import { NewCustomerButton } from "./new-customer-button"
import { CustomerFormDialog } from "./customer-form-dialog"
import { AddCreditDialog } from "./add-credit-dialog"
import { ReceivePaymentDialog } from "./receive-payment-dialog"
import { DeleteCustomerDialog } from "./delete-customer-dialog"

interface CustomersTableProps {
  customers: CustomerKhata[]
}

export function CustomersTable({ customers }: CustomersTableProps) {
  const dialogs = useCustomerDialogs()

  const totalOutstanding = customers.reduce((sum, c) => sum + c.totalDue, 0)
  const customersOwing = customers.filter((c) => c.totalDue > 0).length

  if (customers.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No customers yet"
        description="Add your first customer to start tracking credit."
        action={<NewCustomerButton />}
      />
    )
  }

  return (
    <>
      <div className="flex items-center gap-6 rounded-xl border border-default bg-subtle px-5 py-3 text-sm">
        <div>
          <span className="text-muted">Total outstanding: </span>
          <span
            className={`font-mono font-medium ${totalOutstanding > 0 ? "text-danger" : "text-success"}`}
          >
            {formatPKR(totalOutstanding)}
          </span>
        </div>
        <div>
          <span className="text-muted">Customers owing: </span>
          <span className="font-medium text-primary">{customersOwing}</span>
        </div>
      </div>

      <div className="rounded-xl border border-default overflow-hidden overflow-x-auto">
        <table className="w-full text-sm min-w-160">
          <thead>
            <tr className="border-b border-default bg-subtle">
              <th className="text-left px-4 py-3 font-medium text-muted">Customer</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Phone</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Address</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Last Transaction</th>
              <th className="text-right px-4 py-3 font-medium text-muted">Total Due</th>
              <th className="text-right px-4 py-3 font-medium text-muted">Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr
                key={customer._id}
                className="border-b border-default last:border-0 hover:bg-subtle transition-colors"
              >
                <td className="px-4 py-3 font-medium text-primary">{customer.customerName}</td>
                <td className="px-4 py-3 text-secondary">{customer.phone || "—"}</td>
                <td className="px-4 py-3 text-secondary">{customer.address || "—"}</td>
                <td className="px-4 py-3 text-secondary">
                  {customer.lastTransactionDate ? formatDate(customer.lastTransactionDate) : "—"}
                </td>
                <td className="px-4 py-3 text-right">
                  <span
                    className={`font-mono ${customer.totalDue > 0 ? "text-danger" : "text-muted"}`}
                  >
                    {formatPKR(customer.totalDue)}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger className="inline-flex h-7 w-7 items-center justify-center rounded-md hover:bg-muted transition-colors focus:outline-none">
                      <MoreHorizontal className="size-4 text-secondary" />
                      <span className="sr-only">Open menu</span>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => dialogs.openAddCredit(customer)}>
                        <PlusCircle className="size-4" />
                        Add Credit
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => dialogs.openReceivePayment(customer)}>
                        <MinusCircle className="size-4" />
                        Receive Payment
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => dialogs.openEdit(customer)}>
                        <Pencil className="size-4" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={() => dialogs.openDelete(customer)}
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

      {dialogs.createOpen && (
        <CustomerFormDialog
          mode="create"
          open={dialogs.createOpen}
          onOpenChange={(open) => { if (!open) dialogs.closeAll() }}
        />
      )}
      {dialogs.editing && (
        <CustomerFormDialog
          mode="edit"
          open={!!dialogs.editing}
          onOpenChange={(open) => { if (!open) dialogs.closeAll() }}
          customer={dialogs.editing}
        />
      )}
      {dialogs.addingCreditTo && (
        <AddCreditDialog
          open={!!dialogs.addingCreditTo}
          onOpenChange={(open) => { if (!open) dialogs.closeAll() }}
          customer={dialogs.addingCreditTo}
        />
      )}
      {dialogs.receivingPaymentFrom && (
        <ReceivePaymentDialog
          open={!!dialogs.receivingPaymentFrom}
          onOpenChange={(open) => { if (!open) dialogs.closeAll() }}
          customer={dialogs.receivingPaymentFrom}
        />
      )}
      {dialogs.deleting && (
        <DeleteCustomerDialog
          open={!!dialogs.deleting}
          onOpenChange={(open) => { if (!open) dialogs.closeAll() }}
          customer={dialogs.deleting}
        />
      )}
    </>
  )
}
