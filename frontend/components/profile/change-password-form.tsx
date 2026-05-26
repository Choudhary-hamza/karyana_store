"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"
import { z } from "zod"

import { api, ApiError } from "@/lib/api"
import type { Shopkeeper } from "@/lib/types/shopkeeper"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"

const changePasswordSchema = z
  .object({
    newPassword: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Password must be at least 6 characters"),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })

type ChangePasswordInput = z.infer<typeof changePasswordSchema>

interface ChangePasswordFormProps {
  shopkeeper: Shopkeeper
}

export function ChangePasswordForm({ shopkeeper }: ChangePasswordFormProps) {
  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  })

  async function onSubmit(data: ChangePasswordInput) {
    try {
      await api.put(`/shop/update/${shopkeeper._id}`, { password: data.newPassword })
      toast.success("Password changed")
      form.reset()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not change password.")
    }
  }

  const { isSubmitting, isDirty } = form.formState

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="newPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel>New Password</FormLabel>
              <FormControl>
                <Input type="password" placeholder="Min. 6 characters" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Confirm Password</FormLabel>
              <FormControl>
                <Input type="password" placeholder="Repeat new password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type="submit"
          disabled={!isDirty || isSubmitting}
          className="bg-brand text-brand-on hover:bg-brand-hover"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Changing…
            </>
          ) : (
            "Change password"
          )}
        </Button>
      </form>
    </Form>
  )
}
