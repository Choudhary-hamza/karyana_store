import type { Metadata } from "next"
import { requireShopkeeper, getCookieHeader } from "@/lib/auth"

export const metadata: Metadata = { title: "Suppliers | Smart Grocery" }
import { serverApi, ApiError } from "@/lib/api"
import type { Supplier } from "@/lib/types/supplier"
import { PageHeader } from "@/components/shell/page-header"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { NewSupplierButton } from "@/components/suppliers/new-supplier-button"
import { SuppliersTable } from "@/components/suppliers/suppliers-table"

export default async function SuppliersPage() {
  await requireShopkeeper()

  let suppliers: Supplier[] = []
  let error: string | null = null

  try {
    const cookieHeader = await getCookieHeader()
    suppliers = await serverApi(cookieHeader).get<Supplier[]>("/suppliers")
  } catch (err) {
    error = err instanceof ApiError ? err.message : "Failed to load suppliers."
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Suppliers"
        description="Manage the distributors you buy from"
        action={<NewSupplierButton />}
      />
      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Failed to load suppliers</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : (
        <SuppliersTable suppliers={suppliers} />
      )}
    </div>
  )
}
