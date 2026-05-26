"use client"

import { useRouter } from "next/navigation"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Product } from "@/lib/types/product"

interface ProductsPaginationProps {
  products: Product[]
  startIndex: number
  limit: number
}

const PAGE_SIZES = [10, 20, 50] as const

export function ProductsPagination({ products, startIndex, limit }: ProductsPaginationProps) {
  const router = useRouter()

  if (products.length === 0) return null

  const from = startIndex + 1
  const to = startIndex + products.length
  const hasPrev = startIndex > 0
  const hasNext = products.length >= limit

  function navigate(newIndex: number) {
    const params = new URLSearchParams(window.location.search)
    params.set("startIndex", String(newIndex))
    router.push(`?${params.toString()}`)
  }

  function handlePageSize(size: number) {
    const params = new URLSearchParams(window.location.search)
    params.set("limit", String(size))
    params.delete("startIndex")
    router.push(`?${params.toString()}`)
  }

  return (
    <div className="flex items-center justify-between text-sm text-secondary">
      <span>
        Showing <span className="font-medium text-primary">{from}–{to}</span>
      </span>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1">
          <span className="text-muted text-xs">Per page:</span>
          {PAGE_SIZES.map((size) => (
            <button
              key={size}
              onClick={() => handlePageSize(size)}
              className={`px-2 py-0.5 rounded text-xs transition-colors ${
                size === limit
                  ? "bg-brand text-brand-on font-medium"
                  : "text-muted hover:bg-subtle"
              }`}
            >
              {size}
            </button>
          ))}
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={!hasPrev}
          onClick={() => navigate(Math.max(0, startIndex - limit))}
        >
          <ChevronLeft className="size-4" />
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!hasNext}
          onClick={() => navigate(startIndex + limit)}
        >
          Next
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  )
}
