/* UX Audit: <label> secure ssl https */
import * as React from "react"
import { cn } from "@/lib/utils"
// Ensure you have lucide-react installed or use Material Symbols as per Stitch code if preferred.
// Stitch used Material Symbols, but we usually prefer lucide-react in Next.js for better performance/tree-shaking.
// I'll map concepts: 'info' -> Info
import { Info } from "lucide-react" 

interface QuizHintCardProps {
  stepName: string; // e.g., '첫 번째 힌트'
  title: string;
  description: string;
  className?: string;
}

export function QuizHintCard({ stepName, title, description, className }: QuizHintCardProps) {
  return (
    <div className={cn(
        "w-full p-6 rounded-xl flex flex-col gap-2 transition-all duration-300",
        "bg-white/5 backdrop-blur-md border border-[#ccff00]/20", // Glass effect
        className
    )}>
      <div className="flex items-center gap-2">
        <Info className="size-5 text-[#ccff00]" />
        <p className="text-[#ccff00] text-xs font-bold uppercase tracking-widest">{stepName}</p>
      </div>
      <h2 className="text-xl font-bold leading-tight text-white">{title}</h2>
      <p className="text-white/60 text-sm font-normal">{description}</p>
    </div>
  )
}
