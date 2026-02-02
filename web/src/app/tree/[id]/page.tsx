"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { TreeService } from '@/lib/tree-service';
import { TreeDetail } from '@/types/db';
import { ArrowLeft, Leaf, BoxSelect, Flower, Quote, Snowflake, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';

export default function TreeDetailPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;
    
    const [tree, setTree] = useState<TreeDetail | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            loadTree(id);
        }
    }, [id]);

    const loadTree = async (treeId: string) => {
        try {
            const data = await TreeService.getTreeById(treeId);
            setTree(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="min-h-screen bg-[#0a0b06] text-white flex items-center justify-center">로딩 중...</div>;
    if (!tree) return <div className="min-h-screen bg-[#0a0b06] text-white flex items-center justify-center">수목 정보를 찾을 수 없습니다.</div>;

    const sections = [
        { id: 'leaf', label: '잎', icon: Leaf, data: tree.sections?.leaf },
        { id: 'bark', label: '수피/가지', icon: BoxSelect, data: tree.sections?.bark },
        { id: 'flower', label: '꽃', icon: Flower, data: tree.sections?.flower },
        { id: 'fruit', label: '열매', icon: Quote, data: tree.sections?.fruit },
        { id: 'winter_bud', label: '겨울눈', icon: Snowflake, data: tree.sections?.winter_bud },
    ];

    return (
        <div className="min-h-screen bg-[#0a0b06] text-white font-sans flex flex-col">
            {/* Header */}
            <div className="sticky top-0 z-50 bg-[#0a0b06]/80 backdrop-blur-md px-4 py-4 flex items-center border-b border-white/5">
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
                    className="ml-auto bg-[#C4F20D] text-black hover:bg-[#C4F20D]/80 rounded-full gap-2 font-bold px-4"
                >
                    <Play className="size-4 fill-current" /> 퀴즈 풀기
                </Button>
            </div>

            <div className="flex-1 overflow-y-auto pb-20">
                {/* Main Image */}
                <div className="relative w-full aspect-video bg-[#1A1C0F]">
                    <Image 
                        src={tree.main_image_url || 'https://placehold.co/800x600/1a1a1a/FFF?text=No+Image'} 
                        alt={tree.name}
                        fill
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

                {/* Detailed Sections */}
                <div className="p-6 space-y-8">
                    {sections.filter(s => s.data && s.data.is_enabled).map((section) => (
                        <div key={section.id} className="space-y-4">
                            <div className="flex items-center gap-2">
                                <div className="bg-[#C4F20D]/10 p-2 rounded-xl border border-[#C4F20D]/20">
                                    <section.icon className="size-5 text-[#C4F20D]" />
                                </div>
                                <h3 className="text-lg font-bold text-white">{section.label}</h3>
                            </div>
                            
                            {section.data?.image_url && (
                                <div className="relative aspect-video rounded-2xl overflow-hidden border border-white/10">
                                    <Image 
                                        src={section.data.image_url} 
                                        alt={section.label}
                                        fill
                                        className="object-cover"
                                    />
                                </div>
                            )}
                            
                            <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                                <p className="text-white/80 text-sm leading-relaxed">
                                    {section.data?.content || '정보가 없습니다.'}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
