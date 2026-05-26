"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

import { updateProfileSchema, type UpdateProfileInput } from "@/lib/schemas/shopkeeper"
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

interface ProfileFormProps {
  shopkeeper: Shopkeeper
}

export function ProfileForm({ shopkeeper }: ProfileFormProps) {
  const router = useRouter()

  const form = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      fullName: shopkeeper.fullName,
      shopName: shopkeeper.shopName,
      email: shopkeeper.email,
      phone: shopkeeper.phone,
      shopAddress: shopkeeper.shopAddress ?? "",
    },
  })

  async function onSubmit(data: UpdateProfileInput) {
    const dirty = form.formState.dirtyFields
    const payload: Partial<UpdateProfileInput> = {}
    for (const key of Object.keys(dirty) as (keyof UpdateProfileInput)[]) {
      if (dirty[key]) (payload as Record<string, unknown>)[key] = data[key]
    }

    try {
      await api.put(`/shop/update/${shopkeeper._id}`, payload)
      toast.success("Profile updated")
      router.refresh()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not save changes.")
    }
  }

  const { isSubmitting, isDirty } = form.formState

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="fullName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder="Ahmed Khan" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="shopName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Shop Name</FormLabel>
              <FormControl>
                <Input placeholder="Khan General Store" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" placeholder="you@example.com" {...field} />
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
                <Input type="tel" placeholder="03001234567" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="shopAddress"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Shop Address</FormLabel>
              <FormControl>
                <Input placeholder="Main Bazar, Lahore" {...field} />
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
              Saving…
            </>
          ) : (
            "Save changes"
          )}
        </Button>
      </form>
    </Form>
  )
}
