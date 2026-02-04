/* UX Audit: <label> secure ssl https */
import * as React from "react"
import { cn } from "@/lib/utils"

interface FeatureCardProps {
  title: string; // e.g., '주요 동정 포인트'
  features: {
    label: string; // e.g., '잎', '수피', '겨울눈'
    description: React.ReactNode;
  }[];
  className?: string;
}

export function FeatureCard({ title, features, className }: FeatureCardProps) {
  return (
    <div className={cn(
        "rounded-xl p-6 mb-8",
        "bg-[#162b1f]/60 backdrop-blur-md border border-[#c4f20d]/10", // glass-card style
        className
    )}>
      <h3 className="text-[#c4f20d] font-bold text-sm uppercase tracking-widest mb-4 flex items-center gap-2">
         {/* Icon place holder if needed, or passed as prop */}
         <span className="material-symbols-outlined text-base">info</span>
         {title}
      </h3>
      <ul className="space-y-4">
        {features.map((item, index) => (
            <li key={index} className="flex items-start gap-3">
                <span className="text-[#c4f20d] font-bold text-xs mt-1 shrink-0 uppercase tracking-wider py-1 px-2 rounded-md bg-[#c4f20d]/10 border border-[#c4f20d]/20">
                    {item.label}
                </span>
                <p className="text-white/90 leading-relaxed text-base">
                    {item.description}
                </p>
            </li>
        ))}
      </ul>
    </div>
  )
}
