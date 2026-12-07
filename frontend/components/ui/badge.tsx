import * as React from "react";

import { cn } from "@/lib/utils";

const Badge = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    variant?: "default" | "secondary" | "destructive" | "outline";
  }
>(({ className, variant = "default", ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
      {
        "border-transparent bg-primary-100 text-primary-800":
          variant === "default",
        "border-transparent bg-slate-100 text-slate-800":
          variant === "secondary",
        "border-transparent bg-red-100 text-red-800": variant === "destructive",
        "border-slate-200": variant === "outline",
      },
      className,
    )}
    {...props}
  />
));
Badge.displayName = "Badge";

export { Badge };
