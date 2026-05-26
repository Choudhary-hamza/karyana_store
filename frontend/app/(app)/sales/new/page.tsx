import type { Metadata } from "next"
import { requireShopkeeper, getCookieHeader } from "@/lib/auth"

export const metadata: Metadata = { title: "New Sale | Smart Grocery" }
import { serverApi, ApiError } from "@/lib/api"
import type { Product } from "@/lib/types/product"
import type { CustomerKhata } from "@/lib/types/customer"
import { PageHeader } from "@/components/shell/page-header"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { NewSaleClient } from "@/components/sales/new-sale-client"

export default async function NewSalePage() {
  const shopkeeper = await requireShopkeeper()

  let products: Product[] = []
  let customers: CustomerKhata[] = []
  let error: string | null = null

  try {
    const cookieHeader = await getCookieHeader()
    const client = serverApi(cookieHeader)
    ;[products, customers] = await Promise.all([
      client.get<Product[]>("/products?limit=100"),
      client.get<CustomerKhata[]>("/customers"),
    ])
  } catch (err) {
    error = err instanceof ApiError ? err.message : "Failed to load data."
  }

  return (
    <div className="space-y-6">
      <PageHeader title="New Sale" description="Record a transaction" />
      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Failed to load data</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : (
        <NewSaleClient
          products={products}
          customers={customers}
          shopName={shopkeeper.shopName}
        />
      )}
    </div>
  )
}
