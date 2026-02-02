import * as React from "react"
import { cn } from "@/lib/utils"
import { Search } from "lucide-react"

export interface SearchInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  containerClassName?: string;
}

const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className, containerClassName, ...props }, ref) => {
    return (
      <div className={cn(
        "flex w-full items-center rounded-xl bg-white/5 border border-white/10 backdrop-blur-md focus-within:ring-1 focus-within:ring-[#c4f20d] transition-all",
        containerClassName
      )}>
        <div className="flex h-full items-center justify-center pl-4 text-white/60">
          <Search className="size-5" />
        </div>
        <input
          className={cn(
            "flex h-12 w-full bg-transparent px-3 text-base text-white placeholder:text-white/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
            className
          )}
          ref={ref}
          {...props}
        />
      </div>
    )
  }
)
SearchInput.displayName = "SearchInput"

export { SearchInput }
