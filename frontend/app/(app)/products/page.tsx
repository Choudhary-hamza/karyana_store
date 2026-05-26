import type { Metadata } from "next"
import { requireShopkeeper, getCookieHeader } from "@/lib/auth"

export const metadata: Metadata = { title: "Products | Smart Grocery" }
import { serverApi, ApiError } from "@/lib/api"
import type { Product } from "@/lib/types/product"
import { PageHeader } from "@/components/shell/page-header"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { NewProductButton } from "@/components/products/new-product-button"
import { ProductsFilterBar } from "@/components/products/products-filter-bar"
import { ProductsTable } from "@/components/products/products-table"
import { ProductsPagination } from "@/components/products/products-pagination"

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  await requireShopkeeper()

  const sp = await searchParams
  const limit = Math.min(Number(sp.limit) || 20, 100)
  const startIndex = Math.max(Number(sp.startIndex) || 0, 0)

  const query = new URLSearchParams()
  if (sp.searchTerm) query.set("searchTerm", String(sp.searchTerm))
  if (sp.category) query.set("category", String(sp.category))
  if (sp.lowStock === "true") query.set("lowStock", "true")
  if (sp.sort) query.set("sort", String(sp.sort))
  if (sp.order) query.set("order", String(sp.order))
  query.set("limit", String(limit))
  query.set("startIndex", String(startIndex))

  let products: Product[] = []
  let error: string | null = null

  try {
    const cookieHeader = await getCookieHeader()
    products = await serverApi(cookieHeader).get<Product[]>(`/products?${query.toString()}`)
  } catch (err) {
    error = err instanceof ApiError ? err.message : "Failed to load products."
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Your inventory"
        action={<NewProductButton />}
      />
      <ProductsFilterBar />
      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Failed to load products</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : (
        <>
          <ProductsTable products={products} />
          <ProductsPagination
            products={products}
            startIndex={startIndex}
            limit={limit}
          />
        </>
      )}
    </div>
  )
}
