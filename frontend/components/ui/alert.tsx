import * as React from "react"
import { cn } from "@/lib/utils"

type AlertVariant = "default" | "destructive"

const variantClasses: Record<AlertVariant, string> = {
  default: "bg-card text-card-foreground ring-1 ring-foreground/10",
  destructive: "bg-red-50 text-red-800 ring-1 ring-red-200",
}

function Alert({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & { variant?: AlertVariant }) {
  return (
    <div
      role="alert"
      className={cn("rounded-xl p-4 text-sm", variantClasses[variant], className)}
      {...props}
    />
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("font-semibold mb-1", className)} {...props} />
}

function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("text-sm opacity-90", className)} {...props} />
}

export { Alert, AlertTitle, AlertDescription }
