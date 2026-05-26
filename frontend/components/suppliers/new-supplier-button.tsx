"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SupplierFormDialog } from "./supplier-form-dialog"

export function NewSupplierButton() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        className="bg-brand text-brand-on hover:bg-brand-hover"
      >
        <Plus className="size-4" />
        New Supplier
      </Button>
      <SupplierFormDialog mode="create" open={open} onOpenChange={setOpen} />
    </>
  )
}
