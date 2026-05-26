import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-subtle">
        <Icon className="size-7 text-muted" />
      </div>
      <div>
        <p className="font-medium text-primary">{title}</p>
        <p className="text-sm text-muted mt-1">{description}</p>
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}
