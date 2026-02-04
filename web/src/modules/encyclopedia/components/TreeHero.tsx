import React from 'react';
import Image from 'next/image';
import { TreeDetail } from '@/types/db';

interface TreeHeroProps {
    tree: TreeDetail;
}

export function TreeHero({ tree }: TreeHeroProps) {
    return (
        <div className="relative w-full aspect-video bg-[#1A1C0F]">
            <Image 
                src={tree.main_image_url || 'https://placehold.co/800x600/1a1a1a/FFF?text=No+Image'} 
                alt={tree.name}
                fill
                priority
                sizes="100vw"
                className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0b06] to-transparent"></div>
            <div className="absolute bottom-6 left-6 right-6">
                 <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C4F20D]/20 border border-[#C4F20D]/30 mb-2">
                    <span className="size-2 rounded-full bg-[#C4F20D] animate-pulse"></span>
                    <span className="text-[10px] font-bold text-[#C4F20D] uppercase tracking-wider">기본 정보</span>
                 </div>
                 <p className="text-white/80 text-sm leading-relaxed whitespace-pre-wrap">{tree.description}</p>
            </div>
        </div>
    );
}
