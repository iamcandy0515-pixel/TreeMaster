import React from 'react';
import { Plus, Globe, AlertCircle, CheckCircle2, RotateCcw } from 'lucide-react';
import { SearchInput } from '@/components/ui/search-input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { TreeDetail } from '@/types/db';

interface SourcingHeaderProps {
    searchQuery: string;
    onSearchChange: (val: string) => void;
    selectedTree: TreeDetail | null;
    onClearSelection: () => void;
    statusMessage: { text: string; type: 'info' | 'success' | 'error' };
}

export function SourcingHeader({ 
    searchQuery, 
    onSearchChange, 
    selectedTree, 
    onClearSelection, 
    statusMessage 
}: SourcingHeaderProps) {
    return (
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                <Globe className="size-32 text-emerald-600" />
            </div>
            
            <div className="relative">
                <div className="flex items-center gap-3 mb-2 text-emerald-600">
                    <Plus className="size-5" />
                    <span className="text-xs font-black uppercase tracking-[0.2em]">Tree Image Sourcing Center</span>
                </div>
                <h1 className="text-3xl font-bold text-slate-800 mb-6 tracking-tight">수집 대상 수목 선택</h1>

                <div className="flex gap-3 max-w-xl">
                    <div className="flex-1">
                        <SearchInput 
                            placeholder="수목명 또는 학명으로 필터링..."
                            value={searchQuery}
                            onChange={(e) => onSearchChange(e.target.value)}
                        />
                    </div>
                    {selectedTree && (
                        <Button onClick={onClearSelection} variant="outline" className="h-14 px-6 border-slate-200 hover:bg-slate-50 rounded-2xl font-bold gap-2">
                            <RotateCcw className="size-5" /> 대상 변경
                        </Button>
                    )}
                </div>

                {statusMessage.text && (
                    <div className={cn(
                        "mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold animate-in slide-in-from-top-2",
                        statusMessage.type === 'success' ? "bg-emerald-50 text-emerald-700" :
                        statusMessage.type === 'error' ? "bg-red-50 text-red-700" : "bg-blue-50 text-blue-700"
                    )}>
                        {statusMessage.type === 'error' ? <AlertCircle className="size-4" /> : <CheckCircle2 className="size-4" />}
                        {statusMessage.text}
                    </div>
                )}
            </div>
        </div>
    );
}
