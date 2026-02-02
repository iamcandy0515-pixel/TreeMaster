"use client";

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { 
  Info, Leaf, BoxSelect, Quote, Flower, Snowflake, RefreshCw, 
  CloudUpload, Image as ImageIcon, Bold, Italic, List, Link as LinkIcon,
  CheckCircle2, ArrowLeft, Menu, MonitorSmartphone, Smartphone, 
  CloudSync, Database, ChevronRight, X
} from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import { TreeService } from '@/lib/tree-service';
import { TreeDetail } from '@/types/db';

// ----------------------------------------------------------------------
// Types & Constants
// ----------------------------------------------------------------------

type TabId = 'basic' | 'leaf' | 'bark' | 'flower' | 'fruit' | 'winter_bud' | 'api_sync';

interface TabConfig {
  id: TabId;
  label: string;
  icon: React.ElementType;
}

const TABS: TabConfig[] = [
  { id: 'basic', label: '기본 정보', icon: Info },
  { id: 'leaf', label: '잎 (Leaf)', icon: Leaf },
  { id: 'bark', label: '수피', icon: BoxSelect },
  { id: 'flower', label: '꽃', icon: Flower }, // Fallback icon for flower/fruit if specific ones not available
  { id: 'fruit', label: '열매', icon: Quote }, // Quote as placeholder for fruit or use customized icon
  { id: 'winter_bud', label: '겨울눈', icon: Snowflake },
  { id: 'api_sync', label: '산림청 연동', icon: RefreshCw },
];

// ----------------------------------------------------------------------
// Components: LeftSidebar
// ----------------------------------------------------------------------

interface SidebarProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

function EditorSidebar({ activeTab, onTabChange }: SidebarProps) {
  return (
    <nav className="w-20 md:w-64 bg-[#12140a] border-r border-[#2a2d1a] flex flex-col overflow-y-auto no-scrollbar shrink-0">
      <div className="p-4 space-y-2">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const isSync = tab.id === 'api_sync';

          return (
            <React.Fragment key={tab.id}>
              {isSync && <div className="h-px bg-[#2a2d1a] my-4" />}
              <button
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  "group relative flex w-full items-center gap-3 p-3 rounded-xl transition-all",
                  isActive 
                    ? "bg-[#c4f20d]/10 text-[#c4f20d] border border-[#c4f20d]/20 shadow-[0_0_15px_rgba(196,242,13,0.15)]" 
                    : "text-[#b4ba9c] hover:bg-[#1a1c0d]"
                )}
              >
                <tab.icon className={cn("size-6", isActive ? "fill-current/20" : "")} />
                <span className={cn("hidden md:inline text-sm", isActive ? "font-bold" : "font-medium")}>
                  {tab.label}
                </span>

                {/* Tooltip for Icon-only mode */}
                <span className="absolute left-full ml-4 px-2 py-1 bg-black border border-white/10 rounded-md text-xs font-medium text-white opacity-0 -translate-x-2 pointer-events-none transition-all z-50 whitespace-nowrap group-hover:opacity-100 group-hover:translate-x-0 md:hidden">
                    {tab.label}
                </span>
              </button>
            </React.Fragment>
          );
        })}

        <div className="h-px bg-[#2a2d1a] my-4" />
        
        <Link
            href="/admin/sync"
            className="group relative flex w-full items-center gap-3 p-3 rounded-xl transition-all text-[#b4ba9c] hover:bg-[#c4f20d]/10 hover:text-[#c4f20d]"
        >
            <CloudSync className="size-6" />
            <span className="hidden md:inline text-sm font-medium">일괄 이미지 동기화</span>
            
            {/* Tooltip for Icon-only mode */}
            <span className="absolute left-full ml-4 px-2 py-1 bg-black border border-white/10 rounded-md text-xs font-medium text-white opacity-0 -translate-x-2 pointer-events-none transition-all z-50 whitespace-nowrap group-hover:opacity-100 group-hover:translate-x-0 md:hidden">
                일괄 이미지 동기화
            </span>
        </Link>
      </div>
    </nav>
  );
}

// ----------------------------------------------------------------------
// Components: MobilePreview
// ----------------------------------------------------------------------

interface MobilePreviewProps {
  formData: any;
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

function MobilePreview({ formData, activeTab, onTabChange }: MobilePreviewProps) {
  // --- Interactive States for Simulation ---
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  // Reset state when tab changes
  React.useEffect(() => {
    setSelectedId(null);
    setShowResult(false);
    setIsCorrect(false);
  }, [activeTab]);

  const currentSection = formData.sections?.[activeTab] || { content: '', image_url: '' };
  const previewImage = (activeTab === 'basic' ? formData.main_image_url : currentSection.image_url) 
    || 'https://placehold.co/400x800/2a4a35/FFF?text=No+Image';

  const sectionInfo = TABS.find(t => t.id === activeTab) || TABS[0];
  const Icon = sectionInfo.icon;
  const currentTabIndex = TABS.findIndex(t => t.id === activeTab);
  const nextTab = TABS[currentTabIndex + 1]?.id !== 'api_sync' ? TABS[currentTabIndex + 1]?.id : null;

  // Mock Handle Choice
  const handleChoice = (name: string) => {
    setSelectedId(name);
    setShowResult(true);
    const correct = name === formData.name;
    setIsCorrect(correct);
  };

  const options = [
    formData.distractor_1 || '오답 선택지 1',
    formData.name || '정답 (수목명)',
    formData.distractor_2 || '오답 선택지 2'
  ];

  return (
    <aside className="hidden lg:flex w-[400px] bg-[#12140a] border-l border-[#2a2d1a] flex-col shrink-0 overflow-hidden">
      {/* 1. Preview Zone (Top) - Expands to occupy available space */}
      <div className={cn(
        "flex-1 flex flex-col items-center p-4 relative min-h-0 transition-all duration-700",
        activeTab === 'basic' ? "justify-end" : "justify-center"
      )}>
        <div className="relative w-full aspect-[9/16] max-h-[540px] bg-black rounded-[3rem] border-[8px] border-[#2a2d1a] overflow-hidden shadow-2xl ring-1 ring-[#c4f20d]/10 transition-all duration-700">
        
        {/* Progress Bar Layer - Simplified & Repositioned for focus */}
        <div className="absolute top-6 left-0 w-full flex gap-1 px-5 z-40">
            {TABS.filter(t => t.id !== 'api_sync').map((t, idx) => (
                <div 
                    key={idx} 
                    className={cn(
                        "h-0.5 flex-1 rounded-full",
                        t.id === activeTab ? "bg-[#c4f20d]" : "bg-white/20"
                    )}
                ></div>
            ))}
        </div>

        {/* Home Indicator */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-white/10 rounded-full z-30"></div>

        {/* Main Rendering Logic - Increased Top Padding for breathing room */}
        <div className="relative h-full w-full bg-[#0a0b06] flex flex-col px-5 gap-3 overflow-hidden">
            {activeTab === 'basic' ? (
                /* 1. Answer Mode: Increased padding (pt-14) */
                <div className="flex-1 flex flex-col pt-14 pb-4 gap-4 animate-in fade-in duration-500">
                    
                    {/* Image Area - 4:3 Ratio */}
                    <div className="relative w-full aspect-[4/3] rounded-2xl bg-[#12140a] border border-white/5 overflow-hidden shadow-2xl shrink-0">
                        <img 
                            src={previewImage} 
                            alt="Correct Tree" 
                            className="w-full h-full object-contain" 
                        />
                    </div>

                    {/* Text Area */}
                    <div className="flex-col gap-2 min-h-0">
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#c4f20d] text-black text-[10px] font-black uppercase tracking-wider">
                                <Icon className="size-3" /> 정답 확인
                            </div>
                        </div>

                        <div className="space-y-2 mb-4">
                            <h4 className="text-white text-xl font-bold leading-tight">
                                이 나무는 <span className="text-[#c4f20d]">[{formData.name || '???'}]</span> 입니다.
                            </h4>
                            <div className="overflow-y-auto no-scrollbar max-h-32">
                                <p className="text-white/70 text-[13px] leading-relaxed italic">
                                    "{formData.description?.split('\n')[0] || '등록된 설명이 없습니다.'}"
                                </p>
                            </div>
                        </div>

                        <Button 
                            variant="primary" 
                            className="w-full rounded-2xl h-11 text-xs font-bold shadow-[0_4px_20px_rgba(196,242,13,0.15)]"
                            onClick={() => onTabChange('leaf')}
                        >
                            처음부터 다시 학습하기
                        </Button>
                    </div>
                </div>
            ) : (
                /* 2. Hint Mode: Standardized Start Position (pt-14) */
                <div className="flex-1 flex flex-col pt-14 pb-4 gap-4 overflow-hidden animate-in slide-in-from-right-4 duration-500">
                    
                    {/* Result Overlay Message */}
                    {showResult && (
                        <div className={cn(
                            "absolute top-10 left-1/2 -translate-x-1/2 px-6 py-2 rounded-full border text-xs font-black z-40 animate-in zoom-in-95 duration-300",
                            isCorrect 
                                ? "bg-[#c4f20d] text-black border-[#c4f20d]" 
                                : "bg-red-500 text-white border-red-400"
                        )}>
                            {isCorrect ? "✨ 정답입니다!" : "❌ 다시 시도해보세요!"}
                        </div>
                    )}

                    {/* Compact Image Area - 4:3 Ratio */}
                    <div className="relative w-full aspect-[4/3] rounded-2xl bg-[#12140a] border border-white/5 overflow-hidden shadow-2xl shrink-0 group">
                        <img 
                            src={previewImage} 
                            alt="Hint Preview" 
                            className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105" 
                        />
                    </div>

                    {/* Text Area */}
                    <div className="flex-col gap-2 min-h-0">
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#c4f20d]/10 text-[#c4f20d] text-[10px] font-black uppercase tracking-wider border border-[#c4f20d]/20">
                                <Icon className="size-3" /> {sectionInfo.label}
                            </div>
                            
                            {/* NEW: Retry Button (Text style between Icon and Next) */}
                            {showResult && !isCorrect && (
                                <button 
                                    onClick={() => { setShowResult(false); setSelectedId(null); }}
                                    className="flex items-center gap-1.5 text-[#c4f20d] hover:text-white transition-colors animate-in fade-in"
                                >
                                    <RefreshCw className="size-2.5 animate-spin-slow" />
                                    <span className="text-[10px] font-black uppercase tracking-tighter">다시 풀기</span>
                                </button>
                            )}

                            {/* Top Right Navigator */}
                            {nextTab ? (
                                <button 
                                    className={cn(
                                        "text-[10px] font-black transition-all duration-500 flex items-center gap-1 group py-1 px-2 rounded-lg",
                                        isCorrect 
                                            ? "text-[#c4f20d] bg-[#c4f20d]/10 animate-pulse" 
                                            : "text-white/20 hover:text-white/40"
                                    )}
                                    onClick={() => onTabChange(nextTab as TabId)}
                                >
                                    <span>다음 힌트</span>
                                    <ChevronRight className="size-3" />
                                </button>
                            ) : (
                                <button 
                                    className={cn(
                                        "text-[10px] font-black transition-all duration-500 flex items-center gap-1 group py-1 px-2 rounded-lg",
                                        isCorrect 
                                            ? "text-[#c4f20d] bg-[#c4f20d]/10 animate-pulse" 
                                            : "text-white/20 hover:text-white/40"
                                    )}
                                    onClick={() => onTabChange('basic')}
                                >
                                    <span>정답 보기</span>
                                    <ChevronRight className="size-3" />
                                </button>
                            )}
                        </div>
                        <div className="overflow-y-auto no-scrollbar min-h-[44px] max-h-24 mb-3 py-1">
                            <p className="text-white/90 text-[14px] leading-relaxed italic font-medium">
                                "{currentSection.content || '힌트 내용을 입력하세요.'}"
                            </p>
                        </div>

                         {/* Interactive Options - Minimalist List Style */}
                          <div className="space-y-0.5">
                              {options.map((opt, i) => (
                                  <button
                                      key={i}
                                      disabled={showResult && isCorrect}
                                      onClick={() => handleChoice(opt)}
                                      className={cn(
                                          "w-full group flex items-center gap-4 py-2 px-2 rounded-xl transition-all duration-300",
                                          selectedId === opt 
                                              ? (opt === formData.name ? "text-[#c4f20d]" : "text-red-400")
                                              : "text-white/60 hover:text-white hover:bg-white/5"
                                      )}
                                  >
                                      <span className={cn(
                                          "text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border transition-colors",
                                          selectedId === opt 
                                              ? (opt === formData.name ? "border-[#c4f20d] bg-[#c4f20d] text-black" : "border-red-500 bg-red-400 text-white")
                                              : "border-white/10 text-white/30 group-hover:border-white/30"
                                      )}>
                                          {i + 1}
                                      </span>
                                      <span className="text-xs font-bold tracking-tight">
                                          {opt}
                                      </span>
                                      {selectedId === opt && opt === formData.name && (
                                          <CheckCircle2 className="size-3.5 ml-auto animate-in zoom-in-50" />
                                      )}
                                  </button>
                              ))}
                          </div>
                      </div>
                  </div>
            )}
        </div>
        </div>
        
        {/* Dynamic Lifting Buffer - Raises the frame upward when viewing Basic Info */}
        <div className={cn(
            "w-full transition-all duration-700 ease-in-out shrink-0",
            activeTab === 'basic' ? "h-[480px]" : "h-0"
        )} />
      </div>

      {/* 2. Extra Space Zone (Bottom) - Compact Fixed Height to prevent overlapping */}
      <div className="h-[100px] border-t border-[#2a2d1a]/50 bg-black/5 flex flex-col items-center justify-center p-4 grayscale opacity-30 select-none shrink-0">
        <div className="text-[10px] font-black text-[#c4f20d] uppercase tracking-[0.2em] mb-1">Preview Workspace</div>
        <p className="text-[9px] text-[#b4ba9c] text-center leading-relaxed max-w-[200px]">
          이 영역은 중앙 편집기의 힌트 설명 박스 작업을 위해 확보된 여유 공간입니다.
        </p>
      </div>
    </aside>
  );
}

// ----------------------------------------------------------------------
// Components: FormContent (Center)
// ----------------------------------------------------------------------

interface FormContentProps {
  activeTab: TabId;
  formData: any; // TreeDetail
  onUpdate: (key: string, value: any) => void;
  onSectionUpdate: (type: string, field: string, value: any) => void;
}

function FormContent({ activeTab, formData, onUpdate, onSectionUpdate }: FormContentProps) {
  // If basic tab
  if (activeTab === 'basic') {
      // 1. Parse Description Helper
      const parseDescription = (desc: string = '') => {
        const getVal = (k: string) => {
            const m = desc.match(new RegExp(`\\[${k}\\]\\s*(.*)`));
            return m ? m[1].trim() : '';
        };
        return {
            classification: getVal('구분'),
            habit: getVal('성상'),
            shape: getVal('수형'),
            idPoint: getVal('동정 포인트'),
            // General text is everything else, stripping the known tags lines
            general: desc.replace(/\[(구분|성상|수형|동정 포인트)\].*(\n|$)/g, '').trim()
        };
      };

      const parsed = parseDescription(formData.description);

      const updateDesc = (field: 'classification' | 'habit' | 'shape' | 'idPoint' | 'general', val: string) => {
          const next = { ...parsed, [field]: val };
          // Reconstruct with enforced format
          const newDesc = `[구분] ${next.classification}
[성상] ${next.habit}
[수형] ${next.shape}
[동정 포인트] ${next.idPoint}

${next.general}`.trim();
          onUpdate('description', newDesc);
      };

      return (
        <section className="flex-1 overflow-y-auto no-scrollbar bg-[#0a0b05] p-6">
            <div className="max-w-2xl mx-auto space-y-8">
                 <div className="space-y-4">
                    <h3 className="text-white text-lg font-bold tracking-tight px-1">기본 정보</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="text-xs text-white/50 mb-1 block">이름 (국명)</label>
                            <Input 
                                value={formData.name || ''} 
                                onChange={(e) => onUpdate('name', e.target.value)}
                                className="bg-[#12140a] border-[#2a2d1a] text-white"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-white/50 mb-1 block">학명</label>
                            <Input 
                                value={formData.scientific_name || ''} 
                                onChange={(e) => onUpdate('scientific_name', e.target.value)}
                                className="bg-[#12140a] border-[#2a2d1a] text-white" 
                            />
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <h3 className="text-white text-lg font-bold tracking-tight px-1">퀴즈 선택지 (오답)</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs text-white/50 mb-1 block">오답 선택지 1</label>
                            <Input 
                                placeholder="예: 전나무"
                                value={formData.distractor_1 || ''}
                                onChange={(e) => onUpdate('distractor_1', e.target.value)}
                                className="bg-[#12140a] border-[#2a2d1a] text-white"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-white/50 mb-1 block">오답 선택지 2</label>
                            <Input 
                                placeholder="예: 구상나무"
                                value={formData.distractor_2 || ''}
                                onChange={(e) => onUpdate('distractor_2', e.target.value)}
                                className="bg-[#12140a] border-[#2a2d1a] text-white"
                            />
                        </div>
                    </div>
                    <p className="text-[10px] text-white/30 px-1 italic">* 퀴즈 화면에서 정답(나무 이름)과 함께 섞여서 표시됩니다.</p>
                </div>

                <div className="space-y-4">
                    <h3 className="text-white text-lg font-bold tracking-tight px-1">공개 상태 설정</h3>
                    <div className="flex p-1 bg-white/5 border border-white/5 rounded-xl">
                        {[
                            { id: 'published', label: '게시됨 (공개)', color: 'bg-[#c4f20d] text-black' },
                            { id: 'draft', label: '임시저장 (비공개)', color: 'bg-white/10 text-white' },
                            { id: 'archived', label: '보관됨 (삭제)', color: 'bg-red-500/20 text-red-500' }
                        ].map((status) => (
                            <button
                                key={status.id}
                                onClick={() => onUpdate('status', status.id)}
                                className={cn(
                                    "flex-1 py-2.5 rounded-lg text-xs font-bold transition-all",
                                    formData.status === status.id 
                                        ? `${status.color} shadow-lg` 
                                        : "text-white/40 hover:text-white hover:bg-white/5"
                                )}
                            >
                                {status.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-4">
                    <h3 className="text-white text-lg font-bold tracking-tight px-1">상세 분류 (자동 포맷팅)</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs text-white/50 mb-1 block">구분</label>
                            <Input 
                                placeholder="예: 침엽수 / 상록 교목"
                                value={parsed.classification}
                                onChange={(e) => updateDesc('classification', e.target.value)}
                                className="bg-[#12140a] border-[#2a2d1a] text-white"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-white/50 mb-1 block">성상</label>
                            <Input 
                                placeholder="예: 상록 교목"
                                value={parsed.habit}
                                onChange={(e) => updateDesc('habit', e.target.value)}
                                className="bg-[#12140a] border-[#2a2d1a] text-white"
                            />
                        </div>
                         <div>
                            <label className="text-xs text-white/50 mb-1 block">수형</label>
                            <Input 
                                placeholder="예: 원추형"
                                value={parsed.shape}
                                onChange={(e) => updateDesc('shape', e.target.value)}
                                className="bg-[#12140a] border-[#2a2d1a] text-white"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-white/50 mb-1 block">동정 포인트</label>
                            <Input 
                                placeholder="예: 2개씩 모여나는 잎"
                                value={parsed.idPoint}
                                onChange={(e) => updateDesc('idPoint', e.target.value)}
                                className="bg-[#12140a] border-[#2a2d1a] text-white"
                            />
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <h3 className="text-white text-lg font-bold tracking-tight px-1">대표 이미지</h3>
                    <div className="flex gap-4">
                         <div className="size-24 bg-[#12140a] rounded-xl border border-[#2a2d1a] flex items-center justify-center shrink-0 overflow-hidden">
                             {formData.main_image_url ? (
                                 <Image src={formData.main_image_url} alt="Main" width={96} height={96} className="w-full h-full object-cover" />
                             ) : <ImageIcon className="text-white/20" />}
                         </div>
                         <div className="flex-1 space-y-2">
                             <Input 
                                placeholder="이미지 URL 입력" 
                                value={formData.main_image_url || ''}
                                onChange={(e) => onUpdate('main_image_url', e.target.value)}
                                className="bg-[#12140a] border-[#2a2d1a] text-white"
                             />
                             <div className="flex gap-2">
                                <label className="flex-1">
                                    <div className="flex items-center justify-center h-10 px-4 rounded-xl border border-[#2a2d1a] bg-[#1a1c0d] text-[#c4f20d] text-xs font-bold cursor-pointer hover:bg-[#c4f20d]/10 transition-colors">
                                        <CloudUpload className="size-4 mr-2" /> 파일 선택 및 업로드
                                    </div>
                                    <input 
                                        type="file" 
                                        className="hidden" 
                                        accept="image/*"
                                        onChange={async (e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                try {
                                                    const url = await TreeService.uploadImage(file);
                                                    onUpdate('main_image_url', url);
                                                } catch (err: any) {
                                                    alert("업로드 실패: " + err.message);
                                                }
                                            }
                                        }}
                                    />
                                </label>
                             </div>
                         </div>
                    </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-white text-lg font-bold tracking-tight px-1">추가 설명</h3>
                  <textarea 
                        className="w-full h-32 p-4 bg-[#12140a] border border-[#2a2d1a] rounded-xl text-white focus:ring-1 ring-[#c4f20d] placeholder-[#4f543b] resize-none" 
                        placeholder="위 분류 외에 추가학 생태 정보나 특징을 자유롭게 입력하세요."
                        value={parsed.general}
                        onChange={(e) => updateDesc('general', e.target.value)}
                    ></textarea>
                </div>
            </div>
        </section>
      );
  }

  // Section Tabs
  const currentSection = formData.sections?.[activeTab] || { is_enabled: false, content: '', image_url: '' };
  
  return (
    <section className="flex-1 overflow-y-auto no-scrollbar bg-[#0a0b05] p-6">
      <div className="max-w-2xl mx-auto space-y-8">
        
        {/* Toggle Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-[#171811] border border-[#2a2d1a]">
            <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                <CheckCircle2 className="text-[#c4f20d] size-5" />
                <p className="text-white text-lg font-bold leading-tight">
                    {TABS.find(t => t.id === activeTab)?.label.split(' ')[0] || '섹션'} 활성화
                </p>
                </div>
                <p className="text-[#b4ba9c] text-sm font-normal leading-normal">
                    이 카테고리를 퀴즈 및 수목 도감에 노출합니다.
                </p>
            </div>
            <label className="relative flex h-[31px] w-[51px] cursor-pointer items-center rounded-full border-none bg-[#363928] p-0.5 has-[:checked]:justify-end has-[:checked]:bg-[#c4f20d]">
                <div className="h-full w-[27px] rounded-full bg-white shadow-md"></div>
                <input 
                    type="checkbox" 
                    className="invisible absolute" 
                    checked={currentSection.is_enabled} 
                    onChange={(e) => onSectionUpdate(activeTab, 'is_enabled', e.target.checked)} 
                />
            </label>
        </div>

        {/* Image Upload Area */}
        <div className={cn("space-y-4", !currentSection.is_enabled && "opacity-40 pointer-events-none")}>
          <h3 className="text-white text-lg font-bold tracking-tight px-1">
             상세 이미지
          </h3>
           <div className="flex gap-4">
                 <div className="size-24 bg-[#12140a] rounded-xl border border-[#2a2d1a] flex items-center justify-center shrink-0 overflow-hidden">
                     {currentSection.image_url ? (
                         <Image src={currentSection.image_url} alt="Section" width={96} height={96} className="w-full h-full object-cover" />
                     ) : <ImageIcon className="text-white/20" />}
                 </div>
                 <div className="flex-1 space-y-2">
                     <Input 
                        placeholder="이미지 URL 입력" 
                        value={currentSection.image_url || ''}
                        onChange={(e) => onSectionUpdate(activeTab, 'image_url', e.target.value)}
                        className="bg-[#12140a] border-[#2a2d1a] text-white"
                     />
                     <div className="flex gap-2">
                        <label className="flex-1">
                            <div className="flex items-center justify-center h-10 px-4 rounded-xl border border-[#2a2d1a] bg-[#1a1c0d] text-[#c4f20d] text-xs font-bold cursor-pointer hover:bg-[#c4f20d]/10 transition-colors">
                                <CloudUpload className="size-4 mr-2" /> 파일 선택 및 업로드
                            </div>
                            <input 
                                type="file" 
                                className="hidden" 
                                accept="image/*"
                                onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                        try {
                                            const url = await TreeService.uploadImage(file);
                                            onSectionUpdate(activeTab, 'image_url', url);
                                        } catch (err: any) {
                                            alert("업로드 실패: " + err.message);
                                        }
                                    }
                                }}
                            />
                        </label>
                     </div>
                 </div>
           </div>
        </div>

        {/* Text Editor Area */}
        <div className={cn("space-y-4", !currentSection.is_enabled && "opacity-40 pointer-events-none")}>
          <h3 className="text-white text-lg font-bold tracking-tight px-1">
             힌트 설명
          </h3>
          <div className="rounded-2xl border border-[#2a2d1a] bg-[#12140a] overflow-hidden focus-within:ring-1 focus-within:ring-[#c4f20d]/50 transition-all">
            <textarea 
                className="w-full h-48 p-4 bg-transparent border-none text-white focus:ring-0 placeholder-[#4f543b] resize-none text-base leading-relaxed" 
                placeholder="퀴즈 단계에서 사용자에게 보여줄 힌트 내용을 입력하세요."
                value={currentSection.content || ''}
                onChange={(e) => onSectionUpdate(activeTab, 'content', e.target.value)}
            ></textarea>
          </div>
        </div>

        <div className="h-10"></div>
      </div>
    </section>
  );
}

// ----------------------------------------------------------------------
// Main Page Component
// ----------------------------------------------------------------------

import { ApiSyncSettingsModal } from '@/components/admin/settings/api-sync-modal';

// ... (other imports)

// ... (TABS and other sub-components remain same)

// ----------------------------------------------------------------------
// Main Page Component
// ----------------------------------------------------------------------

// Main Page Component Logic

// ... (other imports)

// ... (TABS component, Sidebar, FormContent)

// ----------------------------------------------------------------------
// Main Page Component
// ----------------------------------------------------------------------

export default function AdminEditorPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');

  const [activeTab, setActiveTab] = useState<TabId>('basic');
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Form Data State
  const [formData, setFormData] = useState<Partial<TreeDetail>>({
      name: '',
      scientific_name: '',
      description: '',
      main_image_url: '',
      status: 'draft',
      distractor_1: '',
      distractor_2: '',
      sections: {}
  });

  // Load Data
  React.useEffect(() => {
    if (id) {
        loadTree(id);
    }
  }, [id]);

  const loadTree = async (treeId: string) => {
      setLoading(true);
      try {
          const data = await TreeService.getTreeById(treeId);
          if (data) {
              setFormData(data);
          }
      } catch (e) {
          console.error("Failed to load tree", e);
          alert("데이터를 불러오는데 실패했습니다.");
      } finally {
          setLoading(false);
      }
  };

  const handleTabChange = (tab: TabId) => {
    if (tab === 'api_sync') {
      setShowSyncModal(true);
    } else {
      setActiveTab(tab);
    }
  };

  // Update Handlers
  const handleUpdate = (key: string, value: any) => {
      // Magic Dispatcher: Intercept Description to extract Sections
      if (key === 'description' && typeof value === 'string') {
          let newDesc = value;
          const sectionMap: Record<string, TabId> = {
              '잎': 'leaf',
              '수피': 'bark',
              '가지': 'bark', // Alias
              '꽃': 'flower',
              '열매': 'fruit',
              '겨울눈': 'winter_bud'
          };

          let updates: Record<string, any> = {};
          let hasSectionUpdate = false;

          // Check for each tag
          for (const [tag, sectionId] of Object.entries(sectionMap)) {
              const regex = new RegExp(`\\[${tag}\\]\\s*([\\s\\S]*?)(?=\\n\\[|$)`, 'g'); // Capture until next [ or end
              const match = regex.exec(newDesc);
              
              if (match) {
                  const content = match[1].trim();
                  if (content) {
                      // We found content for a section!
                      // 1. Mark for update
                      updates[sectionId] = content;
                      hasSectionUpdate = true;
                      
                      // 2. Remove from description (consume it)
                      // We replace with empty string, but need to be careful not to break other tags
                      newDesc = newDesc.replace(match[0], '').trim();
                  }
              }
          }

          if (hasSectionUpdate) {
              setFormData(prev => {
                  const sections = { ...prev.sections };
                  
                  Object.entries(updates).forEach(([secId, content]) => {
                       const key = secId as keyof typeof sections;
                       const current = sections[key] || { 
                           section_type: secId as any, 
                           is_enabled: true, 
                           image_url: '' 
                       };
                       sections[key] = { 
                           ...current, 
                           content: content,
                           is_enabled: true 
                       } as any;
                  });
                  
                  return { ...prev, name: prev.name, description: newDesc, sections };
              });
              return; // logic complete
          }
      }

      setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleSectionUpdate = (type: string, field: string, value: any) => {
      setFormData(prev => {
          const sections = { ...prev.sections };
          const key = type as keyof typeof sections;
          
          const currentSec = sections[key] || { 
              section_type: type as any,
              is_enabled: false,
              content: '',
              image_url: '' 
          };
          
          sections[key] = { ...currentSec, [field]: value } as any;
          return { ...prev, sections };
      });
  };

  const handleSave = async () => {
      setLoading(true);
      try {
          // 1. Save Basic Info
          const savedTree = await TreeService.saveTree({
              id: id || undefined, // undefined for new creation
              name: formData.name,
              scientific_name: formData.scientific_name,
              description: formData.description,
              main_image_url: formData.main_image_url,
              status: formData.status,
              distractor_1: formData.distractor_1,
              distractor_2: formData.distractor_2
          });

          // 2. Save Sections
          if (formData.sections) {
              for (const [type, sec] of Object.entries(formData.sections)) {
                  // Only save if enabled OR has content (to act as draft)
                  // But DB schema constraints or logic might require strict enabled checks?
                  // For now, save all present in state, let is_enabled flag handle visibility.
                  if (sec) {
                    await TreeService.saveSection({
                        tree_id: savedTree.id,
                        section_type: type as any,
                        content: sec.content,
                        image_url: sec.image_url,
                        is_enabled: sec.is_enabled
                    });
                  }
              }
          }
          
          alert("저장되었습니다.");
          if (!id) {
             router.replace(`/admin/editor?id=${savedTree.id}`);
          }
      } catch (e: any) {
          console.error(e);
          alert(`저장 실패: ${e.message}`);
      } finally {
          setLoading(false);
      }
  };

  if (loading && !formData.name && id) {
       return <div className="min-h-screen bg-[#0a0b05] text-white flex items-center justify-center">로딩 중...</div>;
  }

  return (
    <div className="bg-[#f8f8f5] dark:bg-[#0a0b05] font-display text-white min-h-screen flex flex-col overflow-hidden relative">
      <ApiSyncSettingsModal 
        isOpen={showSyncModal} 
        onClose={() => setShowSyncModal(false)} 
      />
      
      {/* Top Bar */}
      <header className="flex items-center bg-[#12140a] border-b border-[#2a2d1a] p-4 justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="bg-[#2a2d1a] rounded-full text-white hover:bg-[#363928]" onClick={() => router.push('/admin')}>
            <ArrowLeft className="size-5" />
          </Button>
          <div>
            <h2 className="text-white text-lg font-bold leading-tight tracking-tight">수목 데이터 편집기</h2>
            <p className="text-[#b4ba9c] text-xs">트리 마스터 관리자 시스템 {id ? '(수정)' : '(신규)'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="rounded-xl border-[#4f543b] text-white hover:bg-[#2a2d1a] h-10 px-4" onClick={() => router.push('/admin')}>
            취소
          </Button>
          <Button 
            variant="primary" 
            className="rounded-xl shadow-lg shadow-[#c4f20d]/10 h-10 px-6"
            onClick={handleSave}
            disabled={loading}
          >
            {loading ? '저장 중...' : '저장'}
          </Button>
          <Link
                href="/admin"
                className="p-2 text-white/60 hover:text-white hover:bg-white/5 rounded-xl ml-1 transition-all"
                title="닫고 편집기 나가기"
            >
                <X className="size-6" />
            </Link>
        </div>
      </header>

      {/* Main Layout */}
      <main className="flex-1 flex overflow-hidden">
        <EditorSidebar activeTab={activeTab} onTabChange={handleTabChange} />
        <FormContent 
            activeTab={activeTab} 
            formData={formData} 
            onUpdate={handleUpdate} 
            onSectionUpdate={handleSectionUpdate} 
        />
        <MobilePreview 
            formData={formData} 
            activeTab={activeTab} 
            onTabChange={handleTabChange}
        />
      </main>

    </div>
  );
}
