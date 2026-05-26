"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

import { customerSchema, type CustomerInput } from "@/lib/schemas/customer"
import { api, ApiError } from "@/lib/api"
import type { CustomerKhata } from "@/lib/types/customer"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"

interface CustomerFormDialogProps {
  mode: "create" | "edit"
  open: boolean
  onOpenChange: (open: boolean) => void
  customer?: CustomerKhata
}

export function CustomerFormDialog({
  mode,
  open,
  onOpenChange,
  customer,
}: CustomerFormDialogProps) {
  const router = useRouter()

  const form = useForm<CustomerInput>({
    resolver: zodResolver(customerSchema),
    defaultValues: { customerName: "", phone: "", address: "" },
  })

  useEffect(() => {
    if (open) {
      if (mode === "edit" && customer) {
        form.reset({
          customerName: customer.customerName,
          phone: customer.phone ?? "",
          address: customer.address ?? "",
        })
      } else {
        form.reset({ customerName: "", phone: "", address: "" })
      }
    }
  }, [open, mode, customer, form])

  async function onSubmit(data: CustomerInput) {
    try {
      const payload = {
        customerName: data.customerName,
        phone: data.phone || undefined,
        address: data.address || undefined,
      }
      if (mode === "create") {
        await api.post("/customers/create", payload)
        toast.success("Customer created")
      } else {
        const dirty = form.formState.dirtyFields
        const partial: Partial<typeof payload> = {}
        for (const key of Object.keys(dirty) as (keyof CustomerInput)[]) {
          if (dirty[key]) (partial as Record<string, unknown>)[key] = payload[key as keyof typeof payload]
        }
        await api.patch(`/customers/update/${customer!._id}`, partial)
        toast.success("Customer updated")
      }
      onOpenChange(false)
      router.refresh()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Something went wrong.")
    }
  }

  const { isSubmitting, isDirty } = form.formState

  return (
    <Dialog open={open} onOpenChange={(isOpen) => onOpenChange(isOpen)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "New Customer" : "Edit Customer"}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="customerName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Customer name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone</FormLabel>
                  <FormControl>
                    <Input type="tel" placeholder="03001234567 (optional)" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address</FormLabel>
                  <FormControl>
                    <Input placeholder="Address (optional)" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="submit"
                disabled={isSubmitting || (mode === "edit" && !isDirty)}
                className="bg-brand text-brand-on hover:bg-brand-hover"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Saving…
                  </>
                ) : mode === "create" ? (
                  "Create Customer"
                ) : (
                  "Save Changes"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
