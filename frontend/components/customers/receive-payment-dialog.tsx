"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

import { receivePaymentSchema, type ReceivePaymentInput } from "@/lib/schemas/customer"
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

interface ReceivePaymentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  customer: CustomerKhata
}

export function ReceivePaymentDialog({ open, onOpenChange, customer }: ReceivePaymentDialogProps) {
  const router = useRouter()

  const form = useForm<ReceivePaymentInput>({
    resolver: zodResolver(receivePaymentSchema),
    defaultValues: { amount: "" as unknown as number },
  })

  useEffect(() => {
    if (open) form.reset({ amount: "" as unknown as number })
  }, [open, form])

  const watchedAmount = form.watch("amount")
  const isOverpayment = Number(watchedAmount) > customer.totalDue && customer.totalDue > 0

  async function onSubmit(data: ReceivePaymentInput) {
    try {
      const res = await api.patch<{ totalDue: number }>(
        `/customers/receive-payment/${customer._id}`,
        { amount: data.amount }
      )
      toast.success(`Payment recorded. Remaining: ${formatPKR(res.totalDue)}`)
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
          <DialogTitle>Receive Payment</DialogTitle>
          <DialogDescription>
            {customer.customerName} — outstanding:{" "}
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
                  <FormLabel>Payment received</FormLabel>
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
                  {isOverpayment && (
                    <p className="text-sm text-warning">
                      Amount exceeds balance — remaining will be floored at Rs 0.
                    </p>
                  )}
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
                  "Record Payment"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
