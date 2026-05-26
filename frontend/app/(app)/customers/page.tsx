import type { Metadata } from "next"
import { requireShopkeeper, getCookieHeader } from "@/lib/auth"

export const metadata: Metadata = { title: "Customers | Smart Grocery" }
import { serverApi, ApiError } from "@/lib/api"
import type { CustomerKhata } from "@/lib/types/customer"
import { PageHeader } from "@/components/shell/page-header"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { NewCustomerButton } from "@/components/customers/new-customer-button"
import { CustomersTable } from "@/components/customers/customers-table"

export default async function CustomersPage() {
  await requireShopkeeper()

  let customers: CustomerKhata[] = []
  let error: string | null = null

  try {
    const cookieHeader = await getCookieHeader()
    customers = await serverApi(cookieHeader).get<CustomerKhata[]>("/customers")
  } catch (err) {
    error = err instanceof ApiError ? err.message : "Failed to load customers."
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers (Khata)"
        description="Track customer credit and payments"
        action={<NewCustomerButton />}
      />
      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Failed to load customers</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : (
        <CustomersTable customers={customers} />
      )}
    </div>
  )
}
