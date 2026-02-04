import React from 'react';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tree } from '@/types/db';

interface TreeListProps {
    trees: Tree[];
    viewMode: 'grid' | 'list';
    onItemClick: (id: string) => void;
}

export function TreeList({ trees, viewMode, onItemClick }: TreeListProps) {
    return (
        <div className={cn(
            "animate-in fade-in slide-in-from-bottom-4 duration-500",
            viewMode === 'grid' 
                ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4" 
                : "flex flex-col gap-3"
        )}>
            {trees.map((tree) => (
                <div 
                    key={tree.id}
                    onClick={() => onItemClick(tree.id)}
                    className={cn(
                        "group cursor-pointer bg-[#1A1C0F] border border-white/5 hover:border-[#C4F20D]/30 transition-all active:scale-[0.98]",
                        viewMode === 'grid' ? "rounded-[2rem] overflow-hidden" : "rounded-2xl p-3 flex items-center gap-4"
                    )}
                >
                    {/* Thumbnail */}
                    <div className={cn(
                        "relative bg-[#0a0b06] overflow-hidden",
                        viewMode === 'grid' ? "aspect-square w-full" : "size-16 rounded-xl shrink-0"
                    )}>
                        <Image 
                            src={tree.main_image_url || 'https://placehold.co/400x400/1a1a1a/FFF?text=No+Image'} 
                            alt={tree.name}
                            fill
                            sizes={viewMode === 'grid' ? "(max-width: 768px) 50vw, 25vw" : "64px"}
                            className="object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        {viewMode === 'grid' && (
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        )}
                    </div>

                    {/* Content */}
                    <div className={cn(
                        "flex flex-col",
                        viewMode === 'grid' ? "p-4" : "flex-1 min-w-0"
                    )}>
                        <h3 className="text-sm font-bold text-white group-hover:text-[#C4F20D] transition-colors truncate">
                            {tree.name}
                        </h3>
                        <p className="text-[10px] text-white/40 italic truncate">
                            {tree.scientific_name || 'No scientific name'}
                        </p>
                        {viewMode === 'grid' && (
                            <div className="mt-3 flex items-center justify-between">
                                <span className="text-[9px] text-white/20 uppercase tracking-widest font-bold">Details</span>
                                <div className="size-5 rounded-full bg-[#C4F20D]/10 flex items-center justify-center">
                                    <ArrowLeft className="size-3 text-[#C4F20D] rotate-180" />
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}
