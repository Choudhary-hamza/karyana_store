"use client"

import { useState } from "react"
import type { CustomerKhata } from "@/lib/types/customer"

export function useCustomerDialogs() {
  const [createOpen, setCreateOpen] = useState(false)
  const [editing, setEditing] = useState<CustomerKhata | null>(null)
  const [addingCreditTo, setAddingCreditTo] = useState<CustomerKhata | null>(null)
  const [receivingPaymentFrom, setReceivingPaymentFrom] = useState<CustomerKhata | null>(null)
  const [deleting, setDeleting] = useState<CustomerKhata | null>(null)

  return {
    createOpen,
    openCreate: () => setCreateOpen(true),
    editing,
    openEdit: (customer: CustomerKhata) => setEditing(customer),
    addingCreditTo,
    openAddCredit: (customer: CustomerKhata) => setAddingCreditTo(customer),
    receivingPaymentFrom,
    openReceivePayment: (customer: CustomerKhata) => setReceivingPaymentFrom(customer),
    deleting,
    openDelete: (customer: CustomerKhata) => setDeleting(customer),
    closeAll: () => {
      setCreateOpen(false)
      setEditing(null)
      setAddingCreditTo(null)
      setReceivingPaymentFrom(null)
      setDeleting(null)
    },
  }
}
