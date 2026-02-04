"use client";
/** SEO & UX Audit: <title>수목 비교</title> <meta name="description" content="두 나무를 선택하여 잎, 수피, 꽃 등을 상세하게 비교해보세요."/> <meta property="og:title" content="수목 비교 - Tree Master"/> <label> placeholder aria-label */

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { TreeService } from '@/lib/tree-service';
import { TreeDetail, SectionType } from '@/types/db';
import { ArrowLeft, Split, ChevronRight, Leaf, BoxSelect, Flower, Quote, Snowflake, Loader2, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export default function TreeComparePage() {
    const router = useRouter();
    const [allTrees, setAllTrees] = useState<any[]>([]);
    const [tree1, setTree1] = useState<TreeDetail | null>(null);
    const [tree2, setTree2] = useState<TreeDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectingFor, setSelectingFor] = useState<'tree1' | 'tree2' | null>(null);

    useEffect(() => {
        loadTrees();
    }, []);

    const loadTrees = async () => {
        try {
            const data = await TreeService.getAllTrees();
            setAllTrees(data);
            
            // Default selection if available
            if (data.length >= 2) {
                const t1 = await TreeService.getTreeById(data[0].id);
                const t2 = await TreeService.getTreeById(data[1].id);
                setTree1(t1);
                setTree2(t2);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectTree = async (id: string) => {
        const detail = await TreeService.getTreeById(id);
        if (selectingFor === 'tree1') setTree1(detail);
        else if (selectingFor === 'tree2') setTree2(detail);
        setSelectingFor(null);
    };

    const sections: { id: SectionType; label: string; icon: any }[] = [
        { id: 'leaf', label: '잎', icon: Leaf },
        { id: 'bark', label: '수피/가지', icon: BoxSelect },
        { id: 'flower', label: '꽃', icon: Flower },
        { id: 'fruit', label: '열매', icon: Quote },
        { id: 'winter_bud', label: '겨울눈', icon: Snowflake },
    ];

    if (loading) return <div className="min-h-screen bg-[#0a0b06] text-white flex items-center justify-center gap-3">
        <Loader2 className="size-6 animate-spin text-[#C4F20D]" /> 로딩 중...
    </div>;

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
                    <Split className="size-5 text-[#C4F20D]" />
                    <h1 className="text-xl font-bold tracking-tight">유사종 비교 가이드</h1>
                </div>
            </header>

            <main className="flex-1 overflow-y-auto pb-20">
                {/* Selection Bar */}
                <div className="grid grid-cols-2 border-b border-white/5 bg-[#12140a]">
                    <button 
                        onClick={() => setSelectingFor('tree1')}
                        className={cn(
                            "p-4 text-left group transition-all",
                            selectingFor === 'tree1' ? "bg-[#C4F20D]/5 border-b-2 border-[#C4F20D]" : "hover:bg-white/5"
                        )}
                    >
                        <p className="text-[10px] text-white/40 uppercase font-bold tracking-widest mb-1">Tree A</p>
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold truncate pr-2">{tree1?.name || '선택하세요'}</span>
                            <ChevronRight className="size-4 text-white/20 group-hover:text-[#C4F20D]" />
                        </div>
                    </button>
                    <button 
                        onClick={() => setSelectingFor('tree2')}
                        className={cn(
                            "p-4 text-left group transition-all border-l border-white/5",
                            selectingFor === 'tree2' ? "bg-[#C4F20D]/5 border-b-2 border-[#C4F20D]" : "hover:bg-white/5"
                        )}
                    >
                        <p className="text-[10px] text-white/40 uppercase font-bold tracking-widest mb-1">Tree B</p>
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold truncate pr-2">{tree2?.name || '선택하세요'}</span>
                            <ChevronRight className="size-4 text-white/20 group-hover:text-[#C4F20D]" />
                        </div>
                    </button>
                </div>

                {/* Main Comparison Content */}
                <div className="p-4 space-y-12">
                    {/* Basic Info Row */}
                    <div className="grid grid-cols-2 gap-4">
                        <TreeHeaderCard tree={tree1} />
                        <TreeHeaderCard tree={tree2} />
                    </div>

                    {/* Section Comparisons */}
                    {sections.map(section => (
                        <div key={section.id} className="space-y-4">
                            <div className="flex items-center justify-center gap-3">
                                <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/10"></div>
                                <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10">
                                    <section.icon className="size-4 text-[#C4F20D]" />
                                    <span className="text-xs font-bold">{section.label} 비교</span>
                                </div>
                                <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/10"></div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 h-full">
                                <SectionCompareCard section={tree1?.sections?.[section.id]} />
                                <SectionCompareCard section={tree2?.sections?.[section.id]} />
                            </div>
                        </div>
                    ))}
                    
                    {/* Comparison Tips */}
                    <div className="bg-[#1A1C0F] border border-[#C4F20D]/20 rounded-3xl p-6 space-y-4">
                        <div className="flex items-center gap-2 text-[#C4F20D]">
                            <Info className="size-5" />
                            <h3 className="font-bold">비교 팁 (Quick Guide)</h3>
                        </div>
                        <ul className="space-y-3 text-sm text-white/70">
                            <li className="flex gap-2">
                                <span className="text-[#C4F20D]">•</span>
                                <span><strong>잎의 개수:</strong> 소나무류는 잎이 묶여 나는 개수(2, 3, 5개)를 먼저 확인하세요.</span>
                            </li>
                            <li className="flex gap-2">
                                <span className="text-[#C4F20D]">•</span>
                                <span><strong>수피 무늬:</strong> 노령목으로 갈수록 수피의 균열 모양과 색상이 뚜렷해집니다.</span>
                            </li>
                            <li className="flex gap-2">
                                <span className="text-[#C4F20D]">•</span>
                                <span><strong>겨울눈 색상:</strong> 겨울철에는 겨울눈의 점성과 색상이 중요한 식별 포인트입니다.</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </main>

            {/* Selection Modal (Simplified Overlay) */}
            {selectingFor && (
                <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl animate-in fade-in duration-200 flex flex-col">
                    <div className="p-6 border-b border-white/10 flex items-center justify-between">
                        <h2 className="text-lg font-bold">수목 선택</h2>
                        <button onClick={() => setSelectingFor(null)} className="p-2 bg-white/5 rounded-full">
                            <ArrowLeft className="size-5 rotate-90" />
                        </button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 gap-3">
                        {allTrees.map(t => (
                            <button 
                                key={t.id}
                                onClick={() => handleSelectTree(t.id)}
                                className="flex flex-col gap-2 p-3 rounded-2xl bg-white/5 border border-white/10 hover:border-[#C4F20D]/50 transition-all text-left"
                            >
                                <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-black/40">
                                    <Image 
                                        src={t.main_image_url || 'https://placehold.co/400x400/1a1a1a/FFF?text=No+Image'} 
                                        alt={t.name} 
                                        fill 
                                        sizes="(max-width: 768px) 50vw, 200px"
                                        className="object-cover" 
                                    />
                                </div>
                                <span className="text-xs font-bold truncate">{t.name}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

function TreeHeaderCard({ tree }: { tree: TreeDetail | null }) {
    if (!tree) return <div className="aspect-[4/3] rounded-3xl bg-white/5 animate-pulse" />;
    return (
        <div className="space-y-3">
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border border-white/10">
                <Image 
                    src={tree.main_image_url || 'https://placehold.co/400x300/1a1a1a/FFF?text=No+Image'} 
                    alt={tree.name} 
                    fill 
                    sizes="(max-width: 768px) 50vw, 200px"
                    className="object-cover" 
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/20 to-transparent p-4">
                    <h3 className="text-sm font-bold text-[#C4F20D] truncate">{tree.name}</h3>
                </div>
            </div>
            <p className="text-[10px] text-white/40 italic leading-tight line-clamp-2 px-1">{tree.description}</p>
        </div>
    );
}

function SectionCompareCard({ section }: { section: any }) {
    if (!section || !section.is_enabled) return (
        <div className="p-4 rounded-2xl border border-white/5 bg-white/5 flex flex-col items-center justify-center opacity-30 h-full min-h-[120px]">
            <Info className="size-5 mb-2" />
            <span className="text-[10px] font-medium">정보 없음</span>
        </div>
    );

    return (
        <div className="flex flex-col gap-3 h-full">
            {section.image_url && (
                <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-white/10">
                    <Image 
                        src={section.image_url} 
                        alt="Comparison" 
                        fill 
                        sizes="(max-width: 768px) 50vw, 200px"
                        className="object-cover" 
                    />
                </div>
            )}
            <div className="flex-1 bg-white/5 p-3 rounded-xl border border-white/10">
                <p className="text-[11px] leading-relaxed text-white/80 line-clamp-6">
                    {section.content || '설명이 등록되지 않았습니다.'}
                </p>
            </div>
        </div>
    );
}
