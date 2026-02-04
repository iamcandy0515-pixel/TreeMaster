"use client";

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Play, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Modular Imports
import { useTreeDetail } from '@/modules/encyclopedia/hooks/use-tree-detail';
import { TreeHero } from '@/modules/encyclopedia/components/TreeHero';
import { TreeSectionList } from '@/modules/encyclopedia/components/TreeSectionList';

export default function TreeDetailPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;
    
    // Use Modular Hook
    const { tree, loading } = useTreeDetail(id);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0a0b06] text-white flex flex-col items-center justify-center gap-4">
                <Loader2 className="size-10 animate-spin text-[#C4F20D]" />
                <p className="text-sm font-medium animate-pulse">상세 정보를 불러오는 중...</p>
            </div>
        );
    }

    if (!tree) {
        return (
            <div className="min-h-screen bg-[#0a0b06] text-white flex flex-col items-center justify-center gap-4 p-6 text-center">
                <p className="text-white/60">수목 정보를 찾을 수 없습니다.</p>
                <Button onClick={() => router.back()} variant="outline" className="border-white/10 text-white">뒤로 가기</Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0b06] text-white font-sans flex flex-col">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-[#0a0b06]/80 backdrop-blur-md px-4 py-4 flex items-center border-b border-white/5">
                <button 
                    onClick={() => router.back()}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                    <ArrowLeft className="size-6 text-[#C4F20D]" />
                </button>
                <div className="ml-2">
                    <h1 className="text-xl font-bold tracking-tight">{tree.name}</h1>
                    <p className="text-[10px] text-white/40 italic">{tree.scientific_name}</p>
                </div>
                <Button 
                    onClick={() => router.push(`/?id=${tree.id}`)}
                    className="ml-auto bg-[#C4F20D] text-black hover:bg-[#C4F20D]/80 rounded-full gap-2 font-bold px-4 transition-all active:scale-95 shadow-[0_0_15px_rgba(196,242,13,0.2)]"
                >
                    <Play className="size-4 fill-current" /> 퀴즈 풀기
                </Button>
            </header>

            <div className="flex-1 overflow-y-auto pb-20 scrollbar-hide">
                {/* Modular Hero Section */}
                <TreeHero tree={tree} />

                {/* Modular Section List */}
                <TreeSectionList tree={tree} />
            </div>
        </div>
    );
}
