"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProductFormDialog } from "./product-form-dialog"

export function NewProductButton() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        className="bg-brand text-brand-on hover:bg-brand-hover"
      >
        <Plus className="size-4" />
        New Product
      </Button>
      <ProductFormDialog mode="create" open={open} onOpenChange={setOpen} />
    </>
  )
}
