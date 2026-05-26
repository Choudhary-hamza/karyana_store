import { getCurrentShopkeeper } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function RootPage() {
  const shopkeeper = await getCurrentShopkeeper();
  if (shopkeeper) redirect("/dashboard");
  redirect("/sign-in");
}
