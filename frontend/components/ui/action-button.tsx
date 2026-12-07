import * as React from "react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface ActionButtonProps extends React.ComponentProps<"button"> {
  icon: LucideIcon
  label: string
  selected?: boolean
}

function ActionButton({
  icon: Icon,
  label,
  selected = false,
  className,
  ...props
}: ActionButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all",
        selected
          ? "border-primary-500 bg-primary-50 text-primary-600"
          : "border-gray-200 dark:border-neutral-600 hover:border-primary-300 text-gray-700 dark:text-gray-300 bg-white dark:bg-neutral-800",
        className,
      )}
      {...props}
    >
      <Icon className="w-5 h-5" />
      <span className="text-sm font-semibold">{label}</span>
    </button>
  )
}

export { ActionButton }