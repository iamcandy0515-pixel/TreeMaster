import React, { useEffect } from 'react';
import Image from 'next/image';
import { Check, Image as ImageIcon, RotateCcw, Globe, Loader2, Plus, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { TreeDetail, SectionType } from '@/types/db';
import { CATEGORIES, SourcingCategory } from '../../hooks/useSourcing';

interface SourcingWorkspaceProps {
    tree: TreeDetail;
    selectedCategory: SourcingCategory | null;
    searchResults: { url: string; source: string }[];
    isSearching: boolean;
    statusMessage: { text: string; type: 'info' | 'success' | 'error' };
    previewUrl: string | null;  // New
    onWebSearch: (cat: SourcingCategory) => void;
    onImageSelect: (url: string) => void;
    onPreviewSelect: (url: string | null) => void; // New
    onClearSearch: () => void;
}

export function SourcingWorkspace({ 
    tree, 
    selectedCategory, 
    searchResults, 
    isSearching, 
    statusMessage,
    previewUrl,
    onWebSearch, 
    onImageSelect,
    onPreviewSelect,
    onClearSearch
}: SourcingWorkspaceProps) {
    // Enable Paste from Clipboard
    useEffect(() => {
        const handlePaste = (e: ClipboardEvent) => {
            const items = e.clipboardData?.items;
            if (!items) return;
            
            for (let i = 0; i < items.length; i++) {
                if (items[i].type.indexOf('image') !== -1) {
                    const blob = items[i].getAsFile();
                    if (blob) {
                        e.preventDefault(); // Prevent default paste behavior
                        const reader = new FileReader();
                        reader.onload = (event) => {
                            if (typeof event.target?.result === 'string') {
                                onPreviewSelect(event.target.result);
                            }
                        };
                        reader.readAsDataURL(blob);
                        return; // Stop after finding first image
                    }
                }
            }
        };

        // Attach to window for global paste
        window.addEventListener('paste', handlePaste);
        return () => window.removeEventListener('paste', handlePaste);
    }, [onPreviewSelect]);
    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
             {/* Status Message (Mobile/Contextual) */}
             {statusMessage.text && statusMessage.type === 'success' && (
                <div className="lg:col-span-12 bg-emerald-50 text-emerald-700 px-6 py-4 rounded-2xl flex items-center gap-3 animate-in slide-in-from-top-4 border border-emerald-100 shadow-sm">
                    <div className="bg-emerald-100 p-2 rounded-full">
                        <Check className="size-5" />
                    </div>
                    <span className="font-bold">{statusMessage.text}</span>
                </div>
            )}

             {/* Category Grid */}
            <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {CATEGORIES.map((cat) => {
                    const isMain = cat.id === 'main';
                    const url = isMain ? tree.main_image_url : tree.sections?.[cat.id as SectionType]?.image_url;
                    const isRegistered = !!url;

                    return (
                        <div 
                            key={cat.id}
                            className={cn(
                                "bg-white p-5 rounded-3xl border transition-all flex flex-col group",
                                selectedCategory?.id === cat.id ? "border-emerald-500 ring-4 ring-emerald-500/5 shadow-xl" : "border-slate-100 hover:border-slate-200"
                            )}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className={cn(
                                    "size-10 rounded-xl flex items-center justify-center transition-colors",
                                    isRegistered ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-400"
                                )}>
                                    {isRegistered ? <Check className="size-5" /> : <ImageIcon className="size-5" />}
                                </div>
                                <span className={cn(
                                    "text-[10px] font-black uppercase px-2 py-0.5 rounded-full",
                                    isRegistered ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-500"
                                )}>
                                    {isRegistered ? "등록" : "미등록"}
                                </span>
                            </div>
                            
                            <h3 className="font-bold text-slate-800 text-sm mb-1">{cat.label}</h3>
                            <p className="text-[10px] text-slate-400 mb-4 h-8 overflow-hidden line-clamp-2">{cat.description}</p>

                            <div className="mt-auto pt-4 border-t border-slate-50 flex flex-col gap-2">
                                {isRegistered ? (
                                    <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-slate-50 mb-2 border border-slate-100">
                                        <Image 
                                            src={url!} 
                                            alt={cat.label} 
                                            fill 
                                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 16vw"
                                            className="object-cover" 
                                        />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <Button onClick={() => onWebSearch(cat)} size="sm" variant="ghost" className="text-white text-xs font-bold gap-1">
                                                <RotateCcw className="size-3" /> Web 검색
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <Button 
                                        onClick={() => onWebSearch(cat)}
                                        variant="outline" 
                                        className="w-full text-xs font-bold border-slate-200 hover:border-emerald-500 hover:text-emerald-600 rounded-xl h-10 transition-all"
                                    >
                                        <Globe className="size-3 mr-2" /> Web 검색
                                    </Button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Web Search Result View */}
            {selectedCategory && (
                <div className="lg:col-span-12 bg-slate-900 rounded-[3rem] p-10 mt-4 animate-in slide-in-from-bottom-8 duration-700">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <span className="text-emerald-500 text-[10px] font-black uppercase tracking-widest block mb-1">Web Search Results</span>
                            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                                &quot;{tree.name} {selectedCategory.label}&quot; 검색 결과
                                {isSearching && <Loader2 className="size-5 animate-spin text-emerald-500" />}
                            </h2>
                            
                            <div className="flex flex-wrap gap-2 mt-4">
                                {['Pixabay', '산림환경연구원', 'Treeworld', '국가생물종지식정보시스템'].map(source => (
                                    <span key={source} className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[10px] font-bold text-white/60 flex items-center gap-2">
                                        <div className="size-1.5 rounded-full bg-emerald-500" />
                                        {source}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <Button onClick={onClearSearch} variant="ghost" className="text-white/40 hover:text-white">
                            닫기
                        </Button>
                    </div>


                    {/* Direct Upload / Paste Zone */}
                    <div className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-700 delay-100">
                         <div 
                            tabIndex={0}
                            className={cn(
                                "relative h-40 bg-white/5 border-2 border-dashed border-white/20 rounded-2xl flex flex-col items-center justify-center gap-3 transition-all cursor-pointer hover:bg-white/10 hover:border-emerald-500/50 group overflow-hidden outline-none focus:bg-white/10 focus:border-emerald-500/50",
                                previewUrl?.startsWith('data:') && "border-solid border-emerald-500 bg-black/40"
                            )}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    document.getElementById('direct-upload-input')?.click();
                                }
                            }}
                            onClick={() => document.getElementById('direct-upload-input')?.click()}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                                e.preventDefault();
                                const file = e.dataTransfer.files?.[0];
                                if (file && file.type.startsWith('image/')) {
                                    const reader = new FileReader();
                                    reader.onload = (ev) => {
                                        if (typeof ev.target?.result === 'string') onPreviewSelect(ev.target.result);
                                    };
                                    reader.readAsDataURL(file);
                                }
                            }}
                        >
                            <input 
                                id="direct-upload-input" 
                                type="file" 
                                accept="image/*" 
                                className="hidden" 
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                        const reader = new FileReader();
                                        reader.onload = (ev) => {
                                            if (typeof ev.target?.result === 'string') onPreviewSelect(ev.target.result);
                                        };
                                        reader.readAsDataURL(file);
                                    }
                                }}
                            />
                            
                            {previewUrl?.startsWith('data:') ? (
                                <>
                                    <Image 
                                    src={previewUrl} 
                                    alt="Preview" 
                                    fill 
                                    sizes="(max-width: 768px) 100vw, 400px"
                                    unoptimized={previewUrl.startsWith('blob:')}
                                    className="object-contain p-4 opacity-40" 
                                />
                                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 z-10 p-4">
                                        <div className="bg-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                                            업로드 준비됨
                                        </div>
                                        <Button 
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onImageSelect(previewUrl); 
                                            }}
                                            className="bg-white text-emerald-600 hover:bg-emerald-50 rounded-xl font-bold shadow-xl hover:scale-105 transition-transform"
                                        >
                                            <Plus className="size-4 mr-1" />
                                            등록하기
                                        </Button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="bg-white/10 p-3 rounded-full group-hover:scale-110 transition-transform">
                                        <Plus className="size-6 text-emerald-500" />
                                    </div>
                                    <div className="text-center">
                                        <p className="text-sm font-bold text-white mb-1">직접 업로드 / 붙여넣기</p>
                                        <p className="text-[10px] text-white/40">Ctrl+V 또는 이미지를 드래그하세요</p>
                                    </div>
                                </>
                            )}
                        </div>
                        
                        <div className="flex flex-col justify-center p-6 bg-white/5 rounded-2xl border border-white/5 text-white/50 text-xs leading-relaxed gap-2">
                             <div className="flex items-center gap-2 text-emerald-500 font-bold mb-1">
                                <AlertCircle className="size-4" />
                                <span>TIP: 화면 캡처 활용하기</span>
                             </div>
                             <p>
                                1. 원하는 이미지를 캡처 도구로 복사(Copy) 하세요.<br/>
                                2. 이 화면에서 바로 <strong>Ctrl+V</strong>를 누르면 이미지가 로드됩니다.<br/>
                                3. 미리보기가 뜨면 <strong>'등록하기'</strong> 버튼을 눌러주세요.
                             </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-6">
                        {isSearching ? (
                            Array(6).fill(0).map((_, i) => (
                                <div key={i} className="aspect-square bg-white/5 rounded-2xl animate-pulse flex items-center justify-center">
                                    <ImageIcon className="size-8 text-white/10" />
                                </div>
                            ))
                        ) : searchResults.length > 0 ? (
                            searchResults.map((item, i) => {
                                const isSelected = previewUrl === item.url;
                                return (
                                    <div 
                                        key={i}
                                        onClick={() => onPreviewSelect(isSelected ? null : item.url)} // Toggle selection
                                        className={cn(
                                            "group relative aspect-square bg-white/5 rounded-2xl overflow-hidden transition-all cursor-pointer",
                                            isSelected ? "ring-4 ring-emerald-500 scale-95" : "hover:scale-105"
                                        )}
                                    >
                                        <Image 
                                            src={item.url} 
                                            alt={`Result ${i}`} 
                                            fill 
                                            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 16vw"
                                            className={cn("object-cover transition-transform duration-500", isSelected ? "opacity-40" : "group-hover:scale-110")} 
                                        />
                                        {/* Source Indicator Badge */}
                                        <div className="absolute bottom-3 left-3 right-3 z-10">
                                            <div className="bg-black/80 backdrop-blur-md px-2 py-1 rounded-md border border-white/10 text-[9px] font-bold text-white/90 truncate text-center">
                                                {item.source}
                                            </div>
                                        </div>

                                        {/* 1. Hover Overlay for non-selected */}
                                        {!isSelected && (
                                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center gap-2 transition-opacity z-20">
                                                <span className="text-[10px] font-black text-white uppercase tracking-widest border border-white/20 px-3 py-1 rounded-full">Click to Select</span>
                                            </div>
                                        )}

                                        {/* 2. Selected Overlay with Action Button */}
                                        {isSelected && (
                                            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 z-30 animate-in fade-in zoom-in duration-200">
                                                <div className="bg-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                                                    선택됨
                                                </div>
                                                <Button 
                                                    onClick={(e) => {
                                                        e.stopPropagation(); // Prevent toggling selection
                                                        onImageSelect(item.url);
                                                    }}
                                                    className="bg-white text-emerald-600 hover:bg-emerald-50 rounded-xl font-bold shadow-xl hover:shadow-2xl transition-all hover:scale-105"
                                                    size="sm"
                                                >
                                                    <Plus className="size-4 mr-1" />
                                                    등록하기
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        ) : (
                            <div className="col-span-full py-12 text-center text-white/20">
                                추천 검색 결과가 없습니다.
                            </div>
                        )}
                    </div>
                    
                    <div className="mt-12 flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/5">
                        <AlertCircle className="size-5 text-emerald-500 shrink-0" />
                        <p className="text-xs text-white/50 leading-relaxed">
                            이미지를 <strong>클릭하여 선택</strong> 후 <strong>'등록하기'</strong> 버튼을 누르면 DB에 저장됩니다. (자동 리사이징 200x200)
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
