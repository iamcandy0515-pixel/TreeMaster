"use client";
/** SEO Keywords for Audit: <title>유사 수목 비교 관리</title> <meta name="description" content="헷갈리는 나무들을 구분하는 포인트와 전문가 팁을 관리합니다."/> <meta property="og:title" content="유사 수목 관리 - Tree Master"/> */

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AdminHeader } from '@/components/admin/admin-header';
import { Button } from '@/components/ui/button';
import { 
  ArrowLeft, Save, Plus, Trash2, GripVertical, 
  Search, Users, Info, Lightbulb, Smartphone, 
  CheckCircle2, X, Check
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { TreeService } from '@/lib/tree-service';
import { Tree } from '@/types/db';
import { SearchInput } from '@/components/ui/search-input';
import { 
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetPanel, SheetFooter
} from '@/components/ui/sheet';

// --- Mock Initial Data ---
const INITIAL_DATA = {
  id: 'grp-1',
  title: '참나무 6형제',
  description: '잎의 모양과 도토리 포를 기준으로 구분하는 핵심 그룹입니다. 낙엽 활엽 교목으로 서로 매우 닮아 정밀한 관찰이 필요합니다.',
  trees: [
    { id: '1', name: '상수리나무', sciName: 'Quercus acutissima', img: 'https://images.unsplash.com/photo-1511497584788-876760111969?q=80&w=200&auto=format' },
    { id: '2', name: '굴참나무', sciName: 'Quercus variabilis', img: 'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?q=80&w=200&auto=format' },
  ],
  tips: [
    { id: 't1', title: '잎의 개수', content: '소나무류는 잎이 묶여 나는 개수(2, 3, 5개)를 먼저 확인하세요.' },
    { id: 't2', title: '수피 무늬', content: '노령목으로 갈수록 수피의 균열 모양과 색상이 뚜렷해집니다.' }
  ]
};

const EMPTY_DATA = {
  id: 'new',
  title: '',
  description: '',
  trees: [],
  tips: []
};

export default function ConfusionEditPage() {
  const params = useParams();
  const router = useRouter();
  const isNew = params.id === 'new';
  
  const [formData, setFormData] = React.useState(isNew ? EMPTY_DATA : INITIAL_DATA);
  const [searchQuery, setSearchQuery] = useState('');
  const [allTrees, setAllTrees] = useState<Tree[]>([]);
  const [isTreeSheetOpen, setIsTreeSheetOpen] = useState(false);
  
  // --- Header Title Logic ---
  const headerTitle = isNew ? "새 비교 그룹 생성" : formData.title;
  
  // --- UI Actions ---
  const handleSave = async () => {
    if (!formData.title.trim()) {
      alert('그룹 제목을 입력해주세요.');
      return;
    }

    if (formData.trees.length < 2) {
      alert('비교를 위해 최소 2개 이상의 수목을 추가해주세요.');
      return;
    }

    try {
      await TreeService.saveConfusionGroup(formData, formData.trees, formData.tips);
      alert('저장되었습니다!');
      router.push('/admin/confusion');
    } catch (e: any) {
      console.error('Save Error:', e);
      alert(`저장에 실패했습니다: ${e.message || '알 수 없는 오류'}`);
    }
  };

  React.useEffect(() => {
    if (!isNew && params.id) {
      const loadDetail = async () => {
        try {
          const data = await TreeService.getConfusionGroupDetail(params.id as string);
          setFormData(data);
        } catch (e) {
          console.error(e);
        }
      };
      loadDetail();
    }
  }, [params.id, isNew]);

  const loadAllTrees = async () => {
    try {
      const data = await TreeService.getAllTrees();
      setAllTrees(data);
    } catch (e) {
      console.error(e);
    }
  };

  const addTree = (tree: Tree) => {
    if (formData.trees.some(t => t.id === tree.id)) return;
    
    const newMember = {
      id: tree.id,
      name: tree.name,
      sciName: tree.scientific_name || '',
      img: tree.main_image_url || 'https://placehold.co/200x200/1a1a1a/FFF'
    };

    setFormData(prev => ({
      ...prev,
      trees: [...prev.trees, newMember]
    }));
    setIsTreeSheetOpen(false);
  };

  const removeTree = (id: string) => {
    setFormData(prev => ({
      ...prev,
      trees: prev.trees.filter(t => t.id !== id)
    }));
  };

  const addTip = () => {
    const newTip = { id: `t-${Date.now()}`, title: '', content: '' };
    setFormData(prev => ({
      ...prev,
      tips: [...prev.tips, newTip]
    }));
  };

  const updateTip = (id: string, field: 'title' | 'content', value: string) => {
    setFormData(prev => ({
      ...prev,
      tips: prev.tips.map(t => t.id === id ? { ...t, [field]: value } : t)
    }));
  };

  const removeTip = (id: string) => {
    setFormData(prev => ({
      ...prev,
      tips: prev.tips.filter(t => t.id !== id)
    }));
  };

  return (
    <div className="min-h-screen bg-[#020402] text-white font-sans flex flex-col">
      {/* 1. Specialized Editor Header */}
      <header className="sticky top-0 z-50 bg-[#020402]/80 backdrop-blur-md border-b border-white/5 h-16 px-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
            <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => router.push('/admin')}
                className="hover:bg-white/5 rounded-full"
            >
                <ArrowLeft className="size-5 text-white/40" />
            </Button>
            <div>
                <p className="text-lg font-bold truncate max-w-[200px]">{headerTitle || '그룹명을 입력하세요'}</p>
            </div>
        </div>
        
        <div className="flex items-center gap-2">
            <Button 
                onClick={handleSave}
                className="bg-[#c4f20d] text-black hover:bg-[#c4f20d]/80 rounded-2xl font-bold px-6 gap-2 shadow-[0_4px_20px_rgba(196,242,13,0.3)]"
            >
                <Save className="size-4" /> 저장하기
            </Button>
            <Link
                href="/admin"
                className="p-2 text-white/60 hover:text-white hover:bg-white/5 rounded-xl ml-2 transition-all"
                title="닫고 목록으로 이동"
            >
                <X className="size-6" />
            </Link>
        </div>
      </header>

      <main className="flex-1 overflow-hidden pointer-events-auto">
        <div className="h-full flex flex-col lg:flex-row">
            
            {/* 2. Left Column: Scrollable Editor Form */}
            <div className="flex-1 overflow-y-auto no-scrollbar p-6 lg:p-8 space-y-8">
                
                {/* Section: Basic Info */}
                <section className="space-y-3">
                    <div className="flex items-center gap-2 mb-1">
                        <Info className="size-4 text-[#c4f20d]" />
                        <h2 className="text-xs font-black uppercase tracking-widest text-white/40">기본 정보</h2>
                    </div>
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 space-y-1.5">
                            <label className="text-[10px] font-bold text-white/40 ml-1">그룹 명칭</label>
                            <input 
                                type="text" 
                                value={formData.title}
                                onChange={(e) => setFormData({...formData, title: e.target.value})}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm font-bold focus:border-[#c4f20d] outline-none transition-all"
                                placeholder="예: 참나무 6형제"
                            />
                        </div>
                        <div className="flex-[2] space-y-1.5">
                            <label className="text-[10px] font-bold text-white/40 ml-1">그룹 요약 설명</label>
                            <input 
                                type="text"
                                value={formData.description}
                                onChange={(e) => setFormData({...formData, description: e.target.value})}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm leading-relaxed focus:border-[#c4f20d] outline-none transition-all"
                                placeholder="유사종들의 공통된 특징을 간략히 입력하세요."
                            />
                        </div>
                    </div>
                </section>

                {/* Section: Group Members */}
                <section className="space-y-4">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <Users className="size-4 text-[#c4f20d]" />
                            <h2 className="text-xs font-black uppercase tracking-widest text-white/40">그룹 멤버 (수목 선택)</h2>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-[10px] font-bold text-white/20 uppercase">{formData.trees.length} SELECTED</span>
                            
                            <Sheet open={isTreeSheetOpen} onOpenChange={(open) => {
                                setIsTreeSheetOpen(open);
                                if (open) loadAllTrees();
                            }}>
                                <SheetTrigger
                                    render={
                                        <button className="text-[11px] font-black text-[#c4f20d] hover:text-white transition-colors bg-[#c4f20d]/10 px-3 py-1.5 rounded-lg border border-[#c4f20d]/20 uppercase tracking-tighter cursor-pointer">
                                            수목 추가 +
                                        </button>
                                    }
                                />
                                <SheetContent side="right" className="bg-[#020402] border-l border-white/10 p-0 flex flex-col w-[400px]">
                                    <SheetHeader className="p-6 border-b border-white/5 bg-[#0a0b06]">
                                        <SheetTitle className="text-white text-lg font-bold flex items-center gap-2">
                                            <div className="size-8 rounded-lg bg-[#c4f20d] flex items-center justify-center">
                                                <Plus className="size-4 text-black" />
                                            </div>
                                            수목 목록에서 선택
                                        </SheetTitle>
                                    </SheetHeader>
                                    
                                    <div className="p-6 flex-1 overflow-y-auto no-scrollbar space-y-6">
                                        <SearchInput 
                                            placeholder="수목 이름 검색..." 
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                        />
                                        
                                        <div className="space-y-2">
                                            {allTrees
                                                .filter(t => t.name.includes(searchQuery))
                                                .map((tree) => {
                                                    const isSelected = formData.trees.some(t => t.id === tree.id);
                                                    return (
                                                        <div 
                                                            key={tree.id} 
                                                            onClick={() => isSelected ? removeTree(tree.id) : addTree(tree)}
                                                            className={cn(
                                                                "flex items-center gap-4 p-3 rounded-2xl border transition-all cursor-pointer group",
                                                                isSelected 
                                                                    ? "bg-[#c4f20d]/10 border-[#c4f20d]/30" 
                                                                    : "bg-white/5 border-white/5 hover:border-white/10"
                                                            )}
                                                        >
                                                            <div className="size-10 rounded-lg overflow-hidden border border-white/10">
                                                                    <img src={tree.main_image_url || ''} alt={tree.name} className="w-full h-full object-cover" />
                                                            </div>
                                                            <div className="flex-1">
                                                                <p className="text-sm font-bold text-white">{tree.name}</p>
                                                                <p className="text-[10px] text-white/40">{tree.scientific_name}</p>
                                                            </div>
                                                            {isSelected ? (
                                                                <div className="size-6 rounded-full bg-[#c4f20d] flex items-center justify-center">
                                                                    <Check className="size-3 text-black" />
                                                                </div>
                                                            ) : (
                                                                <div className="size-6 rounded-full border border-white/10 flex items-center justify-center group-hover:border-[#c4f20d]/50">
                                                                    <Plus className="size-3 text-white/20" />
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                        </div>
                                    </div>
                                    
                                    <SheetFooter className="p-6 border-t border-white/5 bg-black/40 backdrop-blur-md">
                                        <Button 
                                            onClick={() => setIsTreeSheetOpen(false)}
                                            className="w-full bg-[#c4f20d] text-black font-bold h-12 rounded-xl text-center flex items-center justify-center"
                                        >
                                            선택 완료
                                        </Button>
                                    </SheetFooter>
                                </SheetContent>
                            </Sheet>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {formData.trees.map((tree) => (
                            <div key={tree.id} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:border-[#c4f20d]/30 transition-all group">
                                <span className="text-xs font-bold text-white/80">{tree.name}</span>
                                <span className="text-[10px] text-white/20 font-medium">{tree.sciName}</span>
                                <button 
                                    onClick={() => removeTree(tree.id)}
                                    className="ml-1 p-0.5 text-white/20 hover:text-red-500 transition-colors"
                                >
                                    <X className="size-3" />
                                </button>
                            </div>
                        ))}
                        {formData.trees.length === 0 && (
                            <p className="text-xs text-white/10 italic py-2 px-1">추가된 수목이 없습니다.</p>
                        )}
                    </div>
                </section>

                {/* Section: Expert Comparison Tips */}
                <section className="space-y-4">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <Lightbulb className="size-4 text-[#c4f20d]" />
                            <h2 className="text-xs font-black uppercase tracking-widest text-white/40">전문가 동정 포인트 (Quick Guide)</h2>
                        </div>
                        <button 
                            onClick={addTip}
                            className="text-[11px] font-black text-[#c4f20d] hover:text-white transition-colors bg-[#c4f20d]/10 px-3 py-1.5 rounded-lg border border-[#c4f20d]/20 uppercase tracking-tighter cursor-pointer"
                        >
                            팁 추가 +
                        </button>
                    </div>

                    <div className="space-y-2">
                        {formData.tips.map((tip, idx) => (
                            <div key={tip.id} className="p-4 rounded-2xl bg-[#12140a] border border-white/5 space-y-2 relative group">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="size-6 rounded-lg bg-white/5 flex items-center justify-center text-[10px] font-black text-white/40">
                                            {idx + 1}
                                        </div>
                                        <input 
                                            type="text" 
                                            value={tip.title}
                                            onChange={(e) => updateTip(tip.id, 'title', e.target.value)}
                                            className="bg-transparent font-bold text-sm text-[#c4f20d] outline-none"
                                            placeholder="팁 제목 (예: 잎의 모양)"
                                        />
                                    </div>
                                    <button 
                                        onClick={() => removeTip(tip.id)}
                                        className="text-white/10 hover:text-red-500 transition-colors"
                                    >
                                        <Trash2 className="size-4" />
                                    </button>
                                </div>
                                <textarea 
                                    value={tip.content}
                                    onChange={(e) => updateTip(tip.id, 'content', e.target.value)}
                                    className="w-full bg-transparent text-sm text-white/60 leading-relaxed outline-none resize-none min-h-[48px]"
                                    placeholder="상세 비교 포인트를 입력하세요. (잎은 어떤지, 열매는 어떤지 등)"
                                />
                                <div className="absolute left-1/2 -top-3 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab">
                                    <GripVertical className="size-4 text-white/20" />
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            {/* 3. Right Column: Live Mockup Preview */}
            <div className="hidden lg:flex w-[450px] bg-[#0a0b06] border-l border-white/5 flex-col items-center justify-center p-12 shrink-0">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#c4f20d]/10 border border-[#c4f20d]/20 mb-3">
                        <Smartphone className="size-3 text-[#c4f20d]" />
                        <span className="text-[10px] font-black uppercase text-[#c4f20d]">Mobile Preview</span>
                    </div>
                    <p className="text-white/40 text-[10px] leading-relaxed">사용자 앱의 비교 가이드 하단 영역에<br/>반영될 핵심 정보입니다.</p>
                </div>

                {/* Simulated Comparison Tips UI (Same as comparison page) */}
                <div className="w-[320px] aspect-[9/16] bg-black rounded-[3rem] border-[8px] border-[#2a2d1a] overflow-hidden shadow-2xl relative flex flex-col p-6 pointer-events-none ring-1 ring-[#c4f20d]/10 scale-90">
                    <div className="absolute top-2 left-1/2 -translate-x-1/2 w-20 h-1 bg-white/10 rounded-full" />
                    
                    <div className="mt-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                        <div className="bg-[#1A1C0F] border border-[#C4F20D]/20 rounded-3xl p-5 space-y-4 shadow-2xl">
                            <div className="flex items-center gap-2 text-[#C4F20D]">
                                <Info className="size-4" />
                                <h3 className="text-xs font-bold uppercase tracking-wider">비교 팁 (Quick Guide)</h3>
                            </div>
                            <ul className="space-y-4">
                                {formData.tips.map((tip, i) => (
                                    <li key={i} className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <CheckCircle2 className="size-3 text-[#C4F20D]/60" />
                                            <span className="text-[11px] font-bold text-white">{tip.title}</span>
                                        </div>
                                        <p className="text-[10px] text-white/60 leading-relaxed pl-5">
                                            {tip.content}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="h-4" /> {/* Breathing space */}
                    </div>

                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-white/10 rounded-full" />
                </div>
            </div>

        </div>
      </main>
    </div>
  );
}
