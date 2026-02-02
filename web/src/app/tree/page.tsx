"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { TreeService } from '@/lib/tree-service';
import { Tree } from '@/types/db';
import { ArrowLeft, Search, Grid, List, BookOpen, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export default function TreeEncyclopediaPage() {
    const router = useRouter();
    const [trees, setTrees] = useState<Tree[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    useEffect(() => {
        loadTrees();
    }, []);

    const loadTrees = async () => {
        try {
            const data = await TreeService.getAllTrees();
            setTrees(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const filteredTrees = trees.filter(tree => 
        tree.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tree.scientific_name?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-[#0a0b06] text-white font-sans flex flex-col">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-[#0a0b06]/80 backdrop-blur-md border-b border-white/5 px-4 h-16 flex items-center gap-3">
                <button 
                    onClick={() => router.back()}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                    <ArrowLeft className="size-6 text-[#C4F20D]" />
                </button>
                <div className="flex-1 flex items-center gap-2">
                    <BookOpen className="size-5 text-[#C4F20D]" />
                    <h1 className="text-xl font-bold tracking-tight">수목 도감</h1>
                </div>
                <div className="flex items-center bg-white/5 rounded-full p-1 border border-white/10">
                    <button 
                        onClick={() => setViewMode('grid')}
                        className={cn(
                            "p-1.5 rounded-full transition-all",
                            viewMode === 'grid' ? "bg-[#C4F20D] text-black" : "text-white/40"
                        )}
                    >
                        <Grid className="size-4" />
                    </button>
                    <button 
                        onClick={() => setViewMode('list')}
                        className={cn(
                            "p-1.5 rounded-full transition-all",
                            viewMode === 'list' ? "bg-[#C4F20D] text-black" : "text-white/40"
                        )}
                    >
                        <List className="size-4" />
                    </button>
                </div>
            </header>

            <main className="flex-1 p-6 space-y-6">
                {/* Search Bar */}
                <div className="relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-white/30 group-focus-within:text-[#C4F20D] transition-colors" />
                    <Input 
                        placeholder="이름 또는 학명으로 검색..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-white/5 border-white/10 rounded-2xl pl-10 h-12 text-sm focus:border-[#C4F20D] transition-all"
                    />
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4 text-white/40">
                        <Loader2 className="size-8 animate-spin text-[#C4F20D]" />
                        <p className="text-sm font-medium">수목 데이터를 불러오고 있습니다...</p>
                    </div>
                ) : filteredTrees.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-white/40 space-y-2">
                        <Search className="size-12 opacity-10" />
                        <p className="text-sm font-medium">검색 결과가 없습니다.</p>
                    </div>
                ) : (
                    <div className={cn(
                        "animate-in fade-in slide-in-from-bottom-4 duration-500",
                        viewMode === 'grid' 
                            ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4" 
                            : "flex flex-col gap-3"
                    )}>
                        {filteredTrees.map((tree) => (
                            <div 
                                key={tree.id}
                                onClick={() => router.push(`/tree/${tree.id}`)}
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
                )}
            </main>
        </div>
    );
}
