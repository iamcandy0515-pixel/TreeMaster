import * as React from "react"
import { cn } from "@/lib/utils"

export interface QuizProgressProps {
  currentStep: number;
  totalSteps?: number;
}

export function QuizProgress({ currentStep, totalSteps = 5 }: QuizProgressProps) {
  return (
    <div className="flex gap-1.5 mb-6">
      {Array.from({ length: totalSteps }).map((_, i) => (
        <div 
            key={i}
            className={cn(
                "h-1 flex-1 rounded-full transition-all duration-300",
                i === currentStep 
                    ? "bg-[#ccff00] shadow-[0_0_8px_#ccff00]" 
                    : i < currentStep 
                        ? "bg-[#ccff00]/50" // Passed steps
                        : "bg-white/20" // Future steps
            )}
        />
      ))}
    </div>
  )
}
