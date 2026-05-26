"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"

function toDateInput(d: Date): string {
  return d.toISOString().split("T")[0]
}

function getTodayRange() {
  const today = toDateInput(new Date())
  return { startDate: today, endDate: today }
}

function getThisWeekRange() {
  const now = new Date()
  const day = now.getDay()
  const start = new Date(now)
  start.setDate(now.getDate() - day)
  const end = new Date(now)
  end.setDate(now.getDate() + (6 - day))
  return { startDate: toDateInput(start), endDate: toDateInput(end) }
}

function getThisMonthRange() {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), 1)
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0)
  return { startDate: toDateInput(start), endDate: toDateInput(end) }
}

function getLastMonthRange() {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const end = new Date(now.getFullYear(), now.getMonth(), 0)
  return { startDate: toDateInput(start), endDate: toDateInput(end) }
}

const QUICK_RANGES = [
  { label: "Today", getRange: getTodayRange },
  { label: "This Week", getRange: getThisWeekRange },
  { label: "This Month", getRange: getThisMonthRange },
  { label: "Last Month", getRange: getLastMonthRange },
  { label: "All Time", getRange: () => ({ startDate: "", endDate: "" }) },
]

interface ReportDateRangeProps {
  initialStart?: string
  initialEnd?: string
}

export function ReportDateRange({ initialStart = "", initialEnd = "" }: ReportDateRangeProps) {
  const router = useRouter()
  const [startDate, setStartDate] = useState(initialStart)
  const [endDate, setEndDate] = useState(initialEnd)
  const [error, setError] = useState<string | null>(null)

  function buildUrl(start: string, end: string): string {
    const params = new URLSearchParams()
    if (start) params.set("startDate", start)
    if (end) params.set("endDate", end)
    const qs = params.toString()
    return qs ? `/sales/report?${qs}` : "/sales/report"
  }

  function applyRange(start: string, end: string) {
    if (start && end && end < start) {
      setError("End date must be after start date.")
      return
    }
    setError(null)
    router.push(buildUrl(start, end))
  }

  function handleApply() {
    applyRange(startDate, endDate)
  }

  function handleQuickRange(getRange: () => { startDate: string; endDate: string }) {
    const { startDate: s, endDate: e } = getRange()
    setStartDate(s)
    setEndDate(e)
    setError(null)
    router.push(buildUrl(s, e))
  }

  function handleClear() {
    setStartDate("")
    setEndDate("")
    setError(null)
    router.push("/sales/report")
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {QUICK_RANGES.map(({ label, getRange }) => (
          <button
            key={label}
            type="button"
            onClick={() => handleQuickRange(getRange)}
            className="rounded-lg border border-default px-3 py-1.5 text-sm text-secondary hover:bg-subtle transition-colors"
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-muted">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-lg border border-default bg-base px-3 py-2 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-brand"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-muted">End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded-lg border border-default bg-base px-3 py-2 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-brand"
          />
        </div>
        <Button onClick={handleApply} className="bg-brand text-brand-on hover:bg-brand-hover">
          Apply
        </Button>
        {(startDate || endDate) && (
          <button
            type="button"
            onClick={handleClear}
            className="text-sm text-muted hover:text-secondary transition-colors"
          >
            Clear
          </button>
        )}
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  )
}
