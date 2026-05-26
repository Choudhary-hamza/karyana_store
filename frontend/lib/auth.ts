import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api, ApiError, serverApi } from "./api";
import type { Shopkeeper } from "./types/shopkeeper";

export async function getCookieHeader(): Promise<string | null> {
  const cookieStore = await cookies();
  const cookieStr = cookieStore.getAll().map((c) => `${c.name}=${c.value}`).join("; ");
  return cookieStr || null;
}

export async function getCurrentShopkeeper(): Promise<Shopkeeper | null> {
  try {
    const cookieHeader = await getCookieHeader();
    return await serverApi(cookieHeader).get<Shopkeeper>("/shop/profile");
  } catch (err) {
    if (err instanceof ApiError && err.statusCode === 401) return null;
    throw err;
  }
}

export async function requireShopkeeper(): Promise<Shopkeeper> {
  const shopkeeper = await getCurrentShopkeeper();
  if (!shopkeeper) redirect("/sign-in");
  return shopkeeper;
}

export { api };
