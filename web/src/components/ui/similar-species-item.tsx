import * as React from "react"
import Image from "next/image"

interface SimilarSpeciesItemProps {
  name: string;
  description: string;
  imageUrl: string;
  onClick?: () => void;
}

export function SimilarSpeciesItem({ name, description, imageUrl, onClick }: SimilarSpeciesItemProps) {
  return (
    <div 
        className="min-w-[140px] flex flex-col items-center gap-3 cursor-pointer group"
        onClick={onClick}
    >
      <div className="relative w-24 h-24 rounded-full border-2 border-white/10 overflow-hidden group-hover:border-[#c4f20d] transition-colors">
         <Image 
            src={imageUrl} 
            alt={name}
            fill
            sizes="100px"
            className="object-cover"
         />
      </div>
      <div className="text-center">
        <p className="font-bold text-white group-hover:text-[#c4f20d] transition-colors">{name}</p>
        <p className="text-xs text-white/50">{description}</p>
      </div>
    </div>
  )
}
