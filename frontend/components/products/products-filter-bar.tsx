"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Search, X } from "lucide-react"
import { api } from "@/lib/api"
import type { Product } from "@/lib/types/product"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const SORT_OPTIONS = [
  { label: "Newest", sort: "createdAt", order: "desc" },
  { label: "Oldest", sort: "createdAt", order: "asc" },
  { label: "Name A→Z", sort: "name", order: "asc" },
  { label: "Stock low→high", sort: "stockQuantity", order: "asc" },
  { label: "Price low→high", sort: "salePrice", order: "asc" },
  { label: "Price high→low", sort: "salePrice", order: "desc" },
] as const

function toSortKey(sort: string, order: string) {
  return `${sort}_${order}`
}

export function ProductsFilterBar() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const currentSearch = searchParams.get("searchTerm") ?? ""
  const currentCategory = searchParams.get("category") ?? ""
  const lowStock = searchParams.get("lowStock") === "true"
  const currentSort = searchParams.get("sort") ?? "createdAt"
  const currentOrder = searchParams.get("order") ?? "desc"
  const currentSortKey = toSortKey(currentSort, currentOrder)

  const [searchInput, setSearchInput] = useState(currentSearch)
  const [categories, setCategories] = useState<string[]>([])
  const isFirstRender = useRef(true)

  const hasFilters =
    !!currentSearch || !!currentCategory || lowStock || currentSortKey !== "createdAt_desc"

  useEffect(() => {
    api
      .get<Product[]>("/products?limit=100")
      .then((products) => {
        const cats = Array.from(
          new Set(products.map((p) => p.category).filter(Boolean))
        ).sort()
        setCategories(cats)
      })
      .catch(() => {})
  }, [])

  // Debounced search → URL
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    const timer = setTimeout(() => {
      const params = new URLSearchParams(window.location.search)
      if (searchInput) {
        params.set("searchTerm", searchInput)
      } else {
        params.delete("searchTerm")
      }
      params.delete("startIndex")
      router.push(`?${params.toString()}`)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchInput, router])

  function updateParam(key: string, value: string | null) {
    const params = new URLSearchParams(window.location.search)
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    params.delete("startIndex")
    router.push(`?${params.toString()}`)
  }

  function handleSortChange(value: string | null) {
    if (!value) return
    const opt = SORT_OPTIONS.find((o) => toSortKey(o.sort, o.order) === value)
    if (!opt) return
    const params = new URLSearchParams(window.location.search)
    params.set("sort", opt.sort)
    params.set("order", opt.order)
    params.delete("startIndex")
    router.push(`?${params.toString()}`)
  }

  function clearFilters() {
    setSearchInput("")
    router.push("?")
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Search */}
      <div className="relative flex-1 min-w-48">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted pointer-events-none" />
        <Input
          placeholder="Search name, brand, barcode…"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="pl-8"
        />
      </div>

      {/* Category */}
      <Select
        value={currentCategory || "__all__"}
        onValueChange={(v) =>
          updateParam("category", v === "__all__" ? null : v)
        }
      >
        <SelectTrigger className="w-40">
          <SelectValue placeholder="All categories" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">All categories</SelectItem>
          {categories.map((cat) => (
            <SelectItem key={cat} value={cat}>
              {cat}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Low stock toggle */}
      <div className="flex items-center gap-2">
        <Switch
          id="low-stock"
          checked={lowStock}
          onCheckedChange={(v) => updateParam("lowStock", v ? "true" : null)}
        />
        <Label htmlFor="low-stock" className="text-sm cursor-pointer select-none">
          Low stock
        </Label>
      </div>

      {/* Sort */}
      <Select value={currentSortKey} onValueChange={handleSortChange}>
        <SelectTrigger className="w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SORT_OPTIONS.map((opt) => (
            <SelectItem
              key={toSortKey(opt.sort, opt.order)}
              value={toSortKey(opt.sort, opt.order)}
            >
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Clear filters */}
      {hasFilters && (
        <button
          onClick={clearFilters}
          className="flex items-center gap-1 text-sm text-muted hover:text-primary transition-colors"
        >
          <X className="size-3.5" />
          Clear filters
        </button>
      )}
    </div>
  )
}
