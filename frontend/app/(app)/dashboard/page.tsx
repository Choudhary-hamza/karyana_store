import type { Metadata } from "next"
import { TrendingUp, Wallet, Package, AlertTriangle, Truck, Users } from "lucide-react"
import { requireShopkeeper, getCookieHeader } from "@/lib/auth"

export const metadata: Metadata = { title: "Dashboard | Smart Grocery" }
import { serverApi, ApiError } from "@/lib/api"
import type { DashboardSummary } from "@/lib/types/sale"
import { formatPKR } from "@/lib/format"
import { PageHeader } from "@/components/shell/page-header"
import { StatCard } from "@/components/dashboard/stat-card"
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { RetryButton } from "@/components/dashboard/retry-button"

export default async function DashboardPage() {
  const shopkeeper = await requireShopkeeper()

  let summary: DashboardSummary | null = null
  let error: string | null = null

  try {
    const cookieHeader = await getCookieHeader()
    summary = await serverApi(cookieHeader).get<DashboardSummary>("/shop/dashboard")
  } catch (err) {
    error = err instanceof ApiError ? err.message : "Failed to load dashboard data."
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description={`Welcome back, ${shopkeeper.fullName}`}
      />

      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Failed to load dashboard</AlertTitle>
          <AlertDescription className="flex items-center gap-3 mt-2">
            <span>{error}</span>
            <RetryButton />
          </AlertDescription>
        </Alert>
      ) : summary ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <StatCard
            label="Today's Sales"
            value={formatPKR(summary.todaySales)}
            icon={TrendingUp}
            tone="success"
          />
          <StatCard
            label="Total Pending Khata"
            value={formatPKR(summary.totalPendingKhata)}
            icon={Wallet}
            tone="warning"
          />
          <StatCard
            label="Total Products"
            value={summary.totalProducts}
            icon={Package}
            tone="default"
          />
          <StatCard
            label="Low-Stock Products"
            value={summary.lowStockProducts}
            icon={AlertTriangle}
            tone="warning"
          />
          <StatCard
            label="Total Suppliers"
            value={summary.totalSuppliers}
            icon={Truck}
            tone="default"
          />
          <StatCard
            label="Customers on Khata"
            value={summary.totalCustomersOnKhata}
            icon={Users}
            tone="default"
          />
        </div>
      ) : (
        <DashboardSkeleton />
      )}
    </div>
  )
}
