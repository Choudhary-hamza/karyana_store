import { redirect } from "next/navigation"
import { getCurrentShopkeeper } from "@/lib/auth"
import SignInForm from "./sign-in-form"

export default async function SignInPage() {
  const shopkeeper = await getCurrentShopkeeper()
  if (shopkeeper) redirect("/dashboard")

  return <SignInForm />
}
