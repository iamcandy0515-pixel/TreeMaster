import * as React from "react"
import { cn } from "@/lib/utils"

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "flex items-center justify-center gap-2 rounded-full font-bold transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
          // Variants
          variant === 'primary' && "bg-[#c4f20d] text-[#0A1F13] shadow-[0_8px_24px_rgba(196,242,13,0.3)] hover:bg-[#b0d90b]",
          variant === 'secondary' && "bg-white/5 border-2 border-white/20 text-white hover:bg-white/10",
          variant === 'outline' && "border-2 border-[#c4f20d] text-[#c4f20d] hover:bg-[#c4f20d]/10",
          variant === 'ghost' && "bg-transparent text-white hover:bg-white/5",
          // Sizes
          size === 'sm' && "h-8 px-3 text-xs",
          size === 'md' && "h-12 px-6 text-sm",
          size === 'lg' && "h-16 px-8 text-lg",
          size === 'icon' && "size-10 p-0",
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"
