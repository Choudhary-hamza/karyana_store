import type { Metadata } from "next"
import { TrendingUp, Hash } from "lucide-react"

import { requireShopkeeper, getCookieHeader } from "@/lib/auth"

export const metadata: Metadata = { title: "Sales Report | Smart Grocery" }
import { serverApi, ApiError } from "@/lib/api"
import { formatPKR } from "@/lib/format"
import type { SaleReport } from "@/lib/types/sale"
import { PageHeader } from "@/components/shell/page-header"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { ReportDateRange } from "@/components/sales/report-date-range"
import { ReportSalesTable } from "@/components/sales/report-sales-table"

export default async function SalesReportPage({
  searchParams,
}: {
  searchParams: Promise<{ startDate?: string; endDate?: string }>
}) {
  const { startDate, endDate } = await searchParams
  const shopkeeper = await requireShopkeeper()

  const qs = new URLSearchParams()
  if (startDate) qs.set("startDate", startDate)
  if (endDate) qs.set("endDate", endDate)

  let report: SaleReport | null = null
  let error: string | null = null

  try {
    const cookieHeader = await getCookieHeader()
    const client = serverApi(cookieHeader)
    const path = qs.toString() ? `/sales/report?${qs.toString()}` : "/sales/report"
    report = await client.get<SaleReport>(path)
  } catch (err) {
    error = err instanceof ApiError ? err.message : "Failed to load report."
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Sales Report" description="Sales over a date range" />

      <ReportDateRange initialStart={startDate ?? ""} initialEnd={endDate ?? ""} />

      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Failed to load report</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : report ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-default p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <TrendingUp className="size-4" />
                </div>
                <p className="text-sm text-muted">Total Sales</p>
              </div>
              <p className="text-3xl font-mono font-semibold text-primary">
                {formatPKR(report.totalSales)}
              </p>
            </div>

            <div className="rounded-xl border border-default p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                  <Hash className="size-4" />
                </div>
                <p className="text-sm text-muted">Number of Transactions</p>
              </div>
              <p className="text-3xl font-mono font-semibold text-primary">
                {report.numberOfTransactions}
              </p>
            </div>
          </div>

          <ReportSalesTable sales={report.sales} shopName={shopkeeper.shopName} />
        </>
      ) : null}
    </div>
  )
}
