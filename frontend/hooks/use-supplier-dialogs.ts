"use client"

import { useState } from "react"
import type { Supplier } from "@/lib/types/supplier"

export function useSupplierDialogs() {
  const [createOpen, setCreateOpen] = useState(false)
  const [editing, setEditing] = useState<Supplier | null>(null)
  const [deleting, setDeleting] = useState<Supplier | null>(null)

  return {
    createOpen,
    openCreate: () => setCreateOpen(true),
    editing,
    openEdit: (supplier: Supplier) => setEditing(supplier),
    deleting,
    openDelete: (supplier: Supplier) => setDeleting(supplier),
    closeAll: () => {
      setCreateOpen(false)
      setEditing(null)
      setDeleting(null)
    },
  }
}
