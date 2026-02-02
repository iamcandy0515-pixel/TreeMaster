import * as React from "react"
import { cn } from "@/lib/utils"

interface QuizBottomNavProps {
  currentStep: number;
  steps: string[]; // ['잎', '수피', '꽃', '열매', '겨울눈']
}

export function QuizBottomNav({ currentStep, steps }: QuizBottomNavProps) {
  return (
    <div className="flex justify-between items-center px-4 py-2 rounded-full bg-black/40 backdrop-blur-sm border border-white/10">
      {steps.map((label, i) => (
        <div 
            key={i} 
            className={cn(
                "flex items-center gap-1.5 transition-opacity duration-300",
                i === currentStep ? "opacity-100" : "opacity-40"
            )}
        >
          <div className={cn(
              "size-1.5 rounded-full",
              i === currentStep ? "bg-[#ccff00]" : "bg-white"
          )} />
          <span className={cn(
              "text-[10px] font-bold",
              i === currentStep ? "text-[#ccff00]" : "text-white"
          )}>
            {label}
          </span>
        </div>
      ))}
    </div>
  )
}
