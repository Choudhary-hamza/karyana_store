"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import Link from "next/link"
import { Loader2 } from "lucide-react"

import { signInSchema, type SignInInput } from "@/lib/schemas/auth"
import { api, ApiError } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"

export default function SignInForm() {
  const router = useRouter()

  const form = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  })

  async function onSubmit(data: SignInInput) {
    try {
      await api.post("/auth/signin", data)
      router.push("/dashboard")
      router.refresh()
    } catch (err) {
      if (err instanceof ApiError) {
        toast.error(err.message)
        if (err.statusCode === 401 || err.statusCode === 404) {
          form.setError("root", { message: err.message })
        }
      } else {
        toast.error("Could not reach the server. Check that the backend is running.")
      }
    }
  }

  return (
    <div className="w-full max-w-[420px]">
      <Card className="shadow-sm">
        <CardHeader className="text-center pb-2">
          <p className="text-2xl font-bold text-brand tracking-tight">Smart Grocery</p>
          <CardTitle className="text-lg mt-1">Sign in to your account</CardTitle>
          <CardDescription>Enter your email and password to continue</CardDescription>
        </CardHeader>
        <CardContent className="pt-2">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {form.formState.errors.root && (
                <p className="text-sm font-medium text-destructive">
                  {form.formState.errors.root.message}
                </p>
              )}
              <Button
                type="submit"
                size="lg"
                className="w-full bg-brand text-brand-on hover:bg-brand-hover"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Signing in…
                  </>
                ) : (
                  "Sign in"
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      <p className="mt-4 text-center text-sm text-secondary">
        Don&apos;t have an account?{" "}
        <Link href="/sign-up" className="text-brand font-medium hover:underline">
          Create one
        </Link>
      </p>
    </div>
  )
}
