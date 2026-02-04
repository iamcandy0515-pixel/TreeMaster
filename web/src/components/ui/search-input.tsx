import * as React from "react"
import { Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { Input } from "./input"

export interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className, ...props }, ref) => {
    return (
      <div className="relative group w-full">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-white/20 group-focus-within:text-[#c4f20d] transition-colors duration-300" />
        <Input
          className={cn(
            "pl-11 bg-white/[0.03] border-white/5 hover:bg-white/[0.07] focus:bg-black/40 focus:border-[#c4f20d]/30 text-white rounded-2xl h-12 transition-all duration-300",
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
