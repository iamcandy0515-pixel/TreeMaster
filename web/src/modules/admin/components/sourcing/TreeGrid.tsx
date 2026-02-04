import React from 'react';
import { Loader2, Search, Image as ImageIcon, ArrowRight } from 'lucide-react';
import { TreeDetail } from '@/types/db';
import { cn } from '@/lib/utils';

interface TreeGridProps {
    loading: boolean;
    trees: TreeDetail[];
    onSelect: (tree: TreeDetail) => void;
}

export function TreeGrid({ loading, trees, onSelect }: TreeGridProps) {
    // Helper to count registered images
    const getRegCount = (t: TreeDetail) => {
        let count = t.main_image_url ? 1 : 0;
        if (t.sections) {
            Object.values(t.sections).forEach(s => {
                if (s.image_url) count++;
            });
        }
        return count;
    };

    if (loading) {
        return (
            <div className="bg-white border border-slate-100 rounded-[2.5rem] p-32 flex flex-col items-center justify-center text-center">
                <Loader2 className="size-12 text-emerald-500 animate-spin mb-4" />
                <p className="text-slate-400 font-bold">수목 데이터를 불러오는 중...</p>
            </div>
        );
    }

    if (trees.length === 0) {
        return (
            <div className="bg-slate-50 border border-slate-100 rounded-[2.5rem] p-24 flex flex-col items-center justify-center text-center opacity-60">
                <div className="size-20 bg-white shadow-sm rounded-3xl flex items-center justify-center mb-6 text-slate-300">
                    <Search className="size-10" />
                </div>
                <h2 className="text-xl font-bold text-slate-400 mb-2">검색 결과 없음</h2>
                <p className="text-slate-400 text-sm">다른 이름으로 검색해 보세요.</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {trees.map((t) => {
                const regCount = getRegCount(t);
                return (
                    <button 
                        key={t.id}
                        onClick={() => onSelect(t)}
                        className="bg-white p-6 rounded-[2rem] border border-slate-100 hover:border-emerald-200 hover:shadow-xl hover:shadow-emerald-500/5 transition-all text-left flex flex-col group"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className="size-12 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:bg-emerald-50 transition-colors">
                                <ImageIcon className="size-6 text-slate-300 group-hover:text-emerald-500" />
                            </div>
                            <div className="flex flex-col items-end gap-1">
                                <div className={cn(
                                    "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1",
                                    regCount === 6 ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-500"
                                )}>
                                    <span className="text-lg leading-none">{regCount}</span>
                                    <span className="opacity-40">/</span>
                                    <span>6</span>
                                </div>
                                <div className="w-16 h-1 bg-slate-100 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-emerald-500 transition-all duration-500" 
                                        style={{ width: `${(regCount / 6) * 100}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                        <h3 className="text-lg font-bold text-slate-800 mb-1">{t.name}</h3>
                        <p className="text-xs text-slate-400 italic mb-6">{t.scientific_name || 'Scientific Name Missing'}</p>
                        
                        <div className="mt-auto pt-4 border-t border-slate-50 flex items-center justify-between text-emerald-600 font-bold text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                            이미지 수집 시작
                            <ArrowRight className="size-4" />
                        </div>
                    </button>
                );
            })}
        </div>
    );
}
