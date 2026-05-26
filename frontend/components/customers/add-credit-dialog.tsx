"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

import { addCreditSchema, type AddCreditInput } from "@/lib/schemas/customer"
import { api, ApiError } from "@/lib/api"
import { formatPKR } from "@/lib/format"
import type { CustomerKhata } from "@/lib/types/customer"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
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

interface AddCreditDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  customer: CustomerKhata
}

export function AddCreditDialog({ open, onOpenChange, customer }: AddCreditDialogProps) {
  const router = useRouter()

  const form = useForm<AddCreditInput>({
    resolver: zodResolver(addCreditSchema),
    defaultValues: { amount: "" as unknown as number },
  })

  useEffect(() => {
    if (open) form.reset({ amount: "" as unknown as number })
  }, [open, form])

  async function onSubmit(data: AddCreditInput) {
    try {
      const res = await api.patch<{ totalDue: number }>(
        `/customers/add-credit/${customer._id}`,
        { amount: data.amount }
      )
      toast.success(`Khata updated. New total: ${formatPKR(res.totalDue)}`)
      onOpenChange(false)
      router.refresh()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Something went wrong.")
    }
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => onOpenChange(isOpen)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Credit</DialogTitle>
          <DialogDescription>
            {customer.customerName} — current balance:{" "}
            <span className="font-semibold text-foreground">
              {formatPKR(customer.totalDue)}
            </span>
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount to add</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="0.01"
                      step="0.01"
                      placeholder="0.00"
                      {...field}
                      onChange={(e) => field.onChange(e.target.valueAsNumber)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="bg-brand text-brand-on hover:bg-brand-hover"
              >
                {form.formState.isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Saving…
                  </>
                ) : (
                  "Add Credit"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
