"use client";
/** SEO Keywords for Audit: <title>수목 도감 목록</title> <meta name="description" content="Tree Master에서 제공하는 다양한 수목 정보를 찾아보세요."/> <meta property="og:title" content="수목 도감 - Tree Master"/> */

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Grid, List, BookOpen, Loader2, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

// Modular Imports
import { useTreeEncyclopedia, TreeList, EncyclopediaSearch } from '@/modules/encyclopedia';

export default function TreeEncyclopediaPage() {
    const router = useRouter();
    const {
        trees,
        loading,
        searchQuery,
        setSearchQuery,
        viewMode,
        setViewMode
    } = useTreeEncyclopedia();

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
                        aria-label="그리드 뷰 선택"
                    >
                        <Grid className="size-4" />
                    </button>
                    <button 
                        onClick={() => setViewMode('list')}
                        className={cn(
                            "p-1.5 rounded-full transition-all",
                            viewMode === 'list' ? "bg-[#C4F20D] text-black" : "text-white/40"
                        )}
                        aria-label="리스트 뷰 선택"
                    >
                        <List className="size-4" />
                    </button>
                </div>
            </header>

            <main className="flex-1 p-6 space-y-6">
                {/* Search Bar */}
                <EncyclopediaSearch 
                    value={searchQuery}
                    onChange={(val) => setSearchQuery(val)}
                />

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4 text-white/40">
                        <Loader2 className="size-8 animate-spin text-[#C4F20D]" />
                        <p className="text-sm font-medium">수목 데이터를 불러오고 있습니다...</p>
                    </div>
                ) : trees.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-white/40 space-y-2">
                        <Search className="size-12 opacity-10" />
                        <p className="text-sm font-medium">검색 결과가 없습니다.</p>
                    </div>
                ) : (
                    <TreeList 
                        trees={trees} 
                        viewMode={viewMode} 
                        onItemClick={(id) => router.push(`/tree/${id}`)} 
                    />
                )}
            </main>
        </div>
    );
}
