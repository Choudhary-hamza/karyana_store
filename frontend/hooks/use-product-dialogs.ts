"use client"

import { useState } from "react"
import type { Product } from "@/lib/types/product"

export function useProductDialogs() {
  const [createOpen, setCreateOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [deleting, setDeleting] = useState<Product | null>(null)

  return {
    createOpen,
    openCreate: () => setCreateOpen(true),
    editing,
    openEdit: (product: Product) => setEditing(product),
    deleting,
    openDelete: (product: Product) => setDeleting(product),
    closeAll: () => {
      setCreateOpen(false)
      setEditing(null)
      setDeleting(null)
    },
  }
}
