"use client"

import { useEffect } from "react"
import { AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function SuppliersError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-danger-dim">
        <AlertCircle className="size-7 text-danger" />
      </div>
      <div>
        <p className="font-semibold text-primary text-lg">Failed to load suppliers</p>
        <p className="text-sm text-muted mt-1">
          {error.message || "An unexpected error occurred."}
        </p>
      </div>
      <Button onClick={reset} className="bg-brand text-brand-on hover:bg-brand-hover">
        Try again
      </Button>
    </div>
  )
}
