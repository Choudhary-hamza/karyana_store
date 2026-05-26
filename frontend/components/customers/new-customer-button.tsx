"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CustomerFormDialog } from "./customer-form-dialog"

export function NewCustomerButton() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        className="bg-brand text-brand-on hover:bg-brand-hover"
      >
        <Plus className="size-4" />
        New Customer
      </Button>
      <CustomerFormDialog mode="create" open={open} onOpenChange={setOpen} />
    </>
  )
}
