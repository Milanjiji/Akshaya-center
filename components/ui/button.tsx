import * as React from "react"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline"
  size?: "default" | "lg"
}

function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(" ")
}

export function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#293e65] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"

  const variants = {
    default: "bg-[#293e65] text-white hover:bg-[#233454] shadow-sm",
    outline:
      "border border-[#293e65] text-[#293e65] bg-white hover:bg-[#293e65] hover:text-white shadow-sm",
  }

  const sizes = {
    sm: "h-9 px-3 text-xs",
    default: "h-10 px-4 py-2 text-sm",
    lg: "h-11 px-8 py-3 text-base",
  }

  return (
    <button
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    />
  )
}