import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "flex items-center justify-center gap-2 rounded-full font-bold transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
  {
    variants: {
      variant: {
        primary: "bg-[#c4f20d] text-[#0A1F13] shadow-[0_8px_24px_rgba(196,242,13,0.3)] hover:bg-[#b0d90b]",
        secondary: "bg-white/5 border-2 border-white/20 text-white hover:bg-white/10",
        outline: "border-2 border-[#c4f20d] text-[#c4f20d] hover:bg-[#c4f20d]/10",
        ghost: "bg-transparent text-white hover:bg-white/5",
      },
      size: {
        xs: "h-7 px-2 text-[10px]",
        sm: "h-8 px-3 text-xs",
        md: "h-12 px-6 text-sm",
        default: "h-12 px-6 text-sm",
        lg: "h-16 px-8 text-lg",
        icon: "size-10 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
