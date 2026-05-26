import type { Metadata } from "next"
import { requireShopkeeper, getCookieHeader } from "@/lib/auth"

export const metadata: Metadata = { title: "Sales History | Smart Grocery" }
import { serverApi, ApiError } from "@/lib/api"
import type { Sale } from "@/lib/types/sale"
import { PageHeader } from "@/components/shell/page-header"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { SalesTable } from "@/components/sales/sales-table"
import { NewSaleLinkButton } from "@/components/sales/new-sale-link-button"

export default async function SalesPage() {
  const shopkeeper = await requireShopkeeper()

  let sales: Sale[] = []
  let error: string | null = null

  try {
    const cookieHeader = await getCookieHeader()
    const client = serverApi(cookieHeader)
    sales = await client.get<Sale[]>("/sales")
  } catch (err) {
    error = err instanceof ApiError ? err.message : "Failed to load sales."
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales History"
        description="Past transactions"
        action={<NewSaleLinkButton />}
      />
      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Failed to load sales</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : (
        <SalesTable sales={sales} shopName={shopkeeper.shopName} />
      )}
    </div>
  )
}
