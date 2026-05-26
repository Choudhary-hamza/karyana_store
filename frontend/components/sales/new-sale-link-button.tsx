"use client"

import Link from "next/link"
import { Plus } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

export function NewSaleLinkButton() {
  return (
    <Link
      href="/sales/new"
      className={cn(buttonVariants(), "bg-brand text-brand-on hover:bg-brand-hover")}
    >
      <Plus className="size-4" />
      New Sale
    </Link>
  )
}
