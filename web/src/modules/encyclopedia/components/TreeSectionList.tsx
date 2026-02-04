import React from 'react';
import Image from 'next/image';
import { Leaf, BoxSelect, Flower, Quote, Snowflake } from 'lucide-react';
import { TreeDetail } from '@/types/db';

interface TreeSectionListProps {
    tree: TreeDetail;
}

export function TreeSectionList({ tree }: TreeSectionListProps) {
    const sections = [
        { id: 'leaf', label: '잎', icon: Leaf, data: tree.sections?.leaf },
        { id: 'bark', label: '수피/가지', icon: BoxSelect, data: tree.sections?.bark },
        { id: 'flower', label: '꽃', icon: Flower, data: tree.sections?.flower },
        { id: 'fruit', label: '열매', icon: Quote, data: tree.sections?.fruit },
        { id: 'winter_bud', label: '겨울눈', icon: Snowflake, data: tree.sections?.winter_bud },
    ];

    const enabledSections = sections.filter(s => s.data && s.data.is_enabled);

    if (enabledSections.length === 0) {
        return <div className="p-6 text-white/40 text-center text-sm">등록된 상세 부위 정보가 없습니다.</div>;
    }

    return (
        <div className="p-6 space-y-8">
            {enabledSections.map((section) => (
                <div key={section.id} className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="flex items-center gap-2">
                        <div className="bg-[#C4F20D]/10 p-2 rounded-xl border border-[#C4F20D]/20">
                            <section.icon className="size-5 text-[#C4F20D]" />
                        </div>
                        <h3 className="text-lg font-bold text-white">{section.label}</h3>
                    </div>
                    
                    {section.data?.image_url && (
                        <div className="relative aspect-video rounded-2xl overflow-hidden border border-white/10 shadow-lg">
                            <Image 
                                src={section.data.image_url} 
                                alt={section.label}
                                fill
                                sizes="(max-width: 768px) 100vw, 50vw"
                                className="object-cover"
                            />
                        </div>
                    )}
                    
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                        <p className="text-white/80 text-sm leading-relaxed whitespace-pre-wrap">
                            {section.data?.content || '정보가 없습니다.'}
                        </p>
                    </div>
                </div>
            ))}
        </div>
    );
}
