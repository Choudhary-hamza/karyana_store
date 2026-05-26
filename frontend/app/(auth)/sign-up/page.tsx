import { redirect } from "next/navigation"
import { getCurrentShopkeeper } from "@/lib/auth"
import SignUpForm from "./sign-up-form"

export default async function SignUpPage() {
  const shopkeeper = await getCurrentShopkeeper()
  if (shopkeeper) redirect("/dashboard")

  return <SignUpForm />
}
