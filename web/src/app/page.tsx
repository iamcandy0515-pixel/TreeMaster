"use client";

import React, { useState, useEffect } from 'react';
import { Menu, Loader2 } from 'lucide-react';
import { Drawer } from '@/components/ui/drawer';
import { UserOnboardingModal, type UserInfo } from '@/components/ui/user-onboarding-modal';
import Image from 'next/image';
import { TreeService } from '@/lib/tree-service';
import { Tree } from '@/types/db';
import { Button } from '@/components/ui/button';

import { UserService } from '@/lib/user-service';
import { useSearchParams, useRouter } from 'next/navigation';
import { QuizHintCard } from '@/components/ui/quiz-hint-card';
import { QuizBottomNav } from '@/components/ui/quiz-bottom-nav'; // Assuming this exists or I should use standard pills
import { SectionType, TreeDetail } from '@/types/db';
import { ChevronRight, Leaf, FileText, Flower, Cherry, Snowflake, CheckCircle, XCircle, RotateCcw, Play, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const QUIZ_STEPS = ['잎', '수피', '꽃', '열매', '겨울눈'];
const QUIZ_SECTION_KEYS: SectionType[] = ['leaf', 'bark', 'flower', 'fruit', 'winter_bud'];
const STEP_INFO = [
    { label: '잎', key: 'leaf', icon: Leaf, color: 'text-green-500' },
    { label: '수피', key: 'bark', icon: FileText, color: 'text-amber-700' },
    { label: '꽃', key: 'flower', icon: Flower, color: 'text-pink-400' },
    { label: '열매', key: 'fruit', icon: Cherry, color: 'text-red-500' },
    { label: '겨울눈', key: 'winter_bud', icon: Snowflake, color: 'text-blue-300' },
];

export default function HomePage() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  
  // Quiz State
  const [quizTree, setQuizTree] = useState<TreeDetail | null>(null);
  const [options, setOptions] = useState<Tree[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'correct' | 'wrong' | 'revealed'>('loading');
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  useEffect(() => {
    if (status === 'correct' || status === 'revealed') {
        setIsPopupOpen(true);
    } else {
        setIsPopupOpen(false);
    }
  }, [status]);

  const router = useRouter();
  const searchParams = useSearchParams();
  const treeIdParam = searchParams.get('id');

  useEffect(() => {
    if (treeIdParam) {
      loadSpecificTree(treeIdParam);
    } else {
      loadQuiz();
    }
  }, [treeIdParam]);

  const shuffleArray = <T,>(array: T[]): T[] => {
      const newArray = [...array];
      for (let i = newArray.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
      }
      return newArray;
  };

  const loadSpecificTree = async (id: string) => {
    setStatus('loading');
    try {
      const allTrees = await TreeService.getAllTrees();
      // Fetch full details
      const targetDetail = await TreeService.getTreeById(id);
      
      if (!targetDetail) {
        loadQuiz();
        return;
      }

      setQuizTree(targetDetail);
      const otherTrees = allTrees.filter(t => t.id !== targetDetail.id);
      const distractors = shuffleArray(otherTrees).slice(0, 2);
      const quizOptions = shuffleArray([targetDetail, ...distractors]);
      setOptions(quizOptions);
      setStatus('ready');
      setCurrentStep(0);
    } catch (e) {
      console.error(e);
      loadQuiz();
    }
  };

  const loadQuiz = async () => {
    setStatus('loading');
    try {
      // 1. Fetch all trees (In a real app, use a more efficient random query or cached list)
      const allTrees = await TreeService.getAllTrees();
      
      if (allTrees.length < 2) {
         // Not enough data
         setQuizTree(null);
         setStatus('ready');
         return;
      }

      // 2. Pick a random correct answer
      const randomIndex = Math.floor(Math.random() * allTrees.length);
      const correctTreeSummary = allTrees[randomIndex]; // This is just summary

      // 3. Fetch Full Details (Sections)
      const correctTreeDetail = await TreeService.getTreeById(correctTreeSummary.id);
      
      if (!correctTreeDetail) {
         // Fallback if detail fetch failed
         console.error("Detail fetch failed");
         setQuizTree(null); 
         setStatus('ready');
         return;
      }

      setQuizTree(correctTreeDetail);

      // 4. Generate distractors (2 other trees)
      const otherTrees = allTrees.filter(t => t.id !== correctTreeDetail.id);
      const distractors = shuffleArray(otherTrees).slice(0, 2);

      // 5. Shuffle options
      const quizOptions = shuffleArray([correctTreeDetail, ...distractors]);
      setOptions(quizOptions);
      setCurrentStep(0);
      
      setStatus('ready');
    } catch (e) {
      console.error(e);
      setStatus('ready');
    }
  };


  const handleAnswer = async (selectedId: string) => {
    if (status !== 'ready') return;
    
    if (selectedId === quizTree?.id) {
      setStatus('correct');
      
      // Save progress if user is logged in
      if (userInfo && userInfo.id) {
          try {
              // 1. Save Quiz Progress
              await UserService.saveProgress(userInfo.id, quizTree.id, 'quiz', true);
              
              // 2. Give Rewards (10 Points)
              const updatedUser = await UserService.addPoints(userInfo.id, 10);
              setUserInfo(updatedUser);
              
              console.log("🏆 Points added! Current:", updatedUser.points);
          } catch(e) {
              console.error("Failed to save progress", e);
          }
      }

    } else {
      setStatus('wrong');
    }
  };

  const handleNext = () => {
     loadQuiz();
  };

  const handleStepPrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentStep > 0) setCurrentStep(prev => prev - 1);
  };

  const handleStepNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentStep < QUIZ_STEPS.length - 1) setCurrentStep(prev => prev + 1);
  };

  const handleReset = () => {
    setStatus('ready');
    setOptions(prev => shuffleArray([...prev]));
  };

  const handleReveal = () => {
    setStatus('revealed');
  };

  const handleTreeSelect = (id: string) => {
     router.push(`/tree/${id}`);
  };

  return (
    <div className="min-h-screen bg-[#0a0b06] text-white overflow-hidden relative font-sans flex flex-col">
      
      {/* Onboarding Modal Check */}
      <UserOnboardingModal onComplete={(info) => setUserInfo(info)} />
      
      {/* Main Trigger for Drawer (Hamburger Menu) */}
       <button 
        onClick={() => setIsDrawerOpen(true)}
        className="fixed top-6 left-6 z-40 bg-[#1E2210]/80 backdrop-blur-md p-3 rounded-xl border border-white/10 text-[#C4F20D] shadow-lg hover:bg-[#1E2210] transition-all active:scale-95"
      >
        <Menu className="size-6" />
      </button>

      {/* Navigation Drawer */}
      <Drawer 
        isOpen={isDrawerOpen} 
        onClose={() => setIsDrawerOpen(false)} 
        onItemClick={handleTreeSelect}
        userInfo={userInfo} 
      />

      {/* Quiz Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 relative z-10 w-full max-w-md mx-auto">
        
        {status === 'loading' && (
            <div className="flex flex-col items-center gap-4 text-[#C4F20D]">
                <Loader2 className="size-10 animate-spin" />
                <p className="text-sm font-medium animate-pulse">오늘의 퀴즈 로딩 중...</p>
            </div>
        )}

        {!quizTree && status !== 'loading' && (
             <div className="text-center space-y-4">
                <p className="text-white/60">등록된 수목 데이터가 부족합니다.</p>
                <Button onClick={loadQuiz} className="bg-[#c4f20d] text-black hover:bg-[#c4f20d]/80">다시 시도</Button>
             </div>
        )}

        {quizTree && status !== 'loading' && (
            <div className="w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                
                {/* New Quiz Card Layout */}
                <div className="w-full bg-[#12140a] rounded-[2rem] p-5 border border-[#2a2d1a] shadow-2xl relative overflow-hidden">
                    
                    {/* 1. Top Progress Bar */}
                    <div className="flex gap-1.5 mb-5">
                        {QUIZ_STEPS.map((_, idx) => (
                            <div 
                                key={idx} 
                                className={cn(
                                    "h-1 flex-1 rounded-full transition-all duration-300", 
                                    idx <= currentStep ? "bg-[#c4f20d]" : "bg-white/10"
                                )} 
                            />
                        ))}
                    </div>

                    {/* 2. Image Area (Separated) */}
                    <div className="relative aspect-[4/3] w-full bg-[#1A1C0F] rounded-xl overflow-hidden mb-4 border border-white/5">
                        <Image 
                            src={quizTree.sections?.[QUIZ_SECTION_KEYS[currentStep]]?.image_url || quizTree.main_image_url || 'https://placehold.co/600x800/1a1a1a/FFF?text=No+Image'} 
                            alt={`Quiz Tree - ${QUIZ_STEPS[currentStep]}`} 
                            fill
                            className="object-cover"
                            priority
                        />
                        {/* Tag on Image (Optional, based on screenshot usually not there, but maybe nice) */}
                         <div className="absolute top-4 left-4 bg-[#ffcc80] text-[#5e4b35] text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                            {QUIZ_STEPS[currentStep]}과 상세
                        </div>

                        {/* Wrong Answer Overlay */}
                        {status === 'wrong' && (
                            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-md border border-red-500/30 text-red-400 px-5 py-2 rounded-full shadow-lg flex items-center gap-2 z-10 animate-in fade-in slide-in-from-bottom-2">
                                <XCircle className="size-4" />
                                <span className="text-sm font-bold">오답입니다</span>
                            </div>
                        )}
                    </div>

                    {/* 3. Control Row (Badge/NextQuestion & Next Button) */}
                    <div className="flex items-center justify-between mb-4 min-h-[32px]">
                        <div className="flex items-center gap-2">
                            {status === 'correct' || status === 'revealed' ? (
                                <button
                                    onClick={handleNext} 
                                    className="flex items-center gap-2 border border-[#c4f20d] text-[#c4f20d] px-4 py-1.5 rounded-full bg-[#c4f20d]/10 hover:bg-[#c4f20d]/20 transition-all font-bold text-xs animate-in zoom-in"
                                >
                                    <Play className="size-3.5 fill-current" />
                                    <span>다음 문제 풀기</span>
                                </button>
                            ) : (
                                <>
                                    {(() => {
                                        const Info = STEP_INFO[currentStep];
                                        const Icon = Info.icon;
                                        return (
                                            <div className="flex items-center gap-2 border border-[#c4f20d] text-[#c4f20d] px-4 py-1.5 rounded-full bg-[#c4f20d]/5">
                                                <Icon className="size-3.5" />
                                                <span className="text-[11px] font-bold tracking-wide uppercase">{Info.label}</span>
                                            </div>
                                        );
                                    })()}

                                    {status === 'wrong' && (
                                        <button 
                                            onClick={handleReset}
                                            className="flex items-center gap-1.5 text-red-500 hover:text-red-400 transition-colors text-xs font-bold px-2"
                                        >
                                            <RotateCcw className="size-3.5" /> 다시풀기
                                        </button>
                                    )}
                                </>
                            )}
                        </div>

                        {status !== 'correct' && status !== 'revealed' && (
                           currentStep < QUIZ_STEPS.length - 1 ? (
                                <button 
                                    onClick={handleStepNext}
                                    className="flex items-center gap-1 text-xs text-white/40 hover:text-white transition-colors font-medium"
                                >
                                    다음 힌트 <ChevronRight className="size-3" />
                                </button>
                            ) : (
                                <button 
                                    onClick={handleReveal}
                                    disabled={status !== 'ready' && status !== 'wrong'} 
                                    className="flex items-center gap-1 text-xs text-[#c4f20d] hover:text-white transition-colors font-bold"
                                >
                                    정답 보기 <ChevronRight className="size-3" />
                                </button>
                            )
                        )}
                    </div>

                    {/* 4. Hint Text */}
                    <div className="mb-4 min-h-[40px]">
                        <p className="text-lg text-white font-medium italic leading-relaxed break-keep">
                            "{quizTree.sections?.[QUIZ_SECTION_KEYS[currentStep]]?.content || '이 부분에 대한 설명이 등록되지 않았습니다.'}"
                        </p>
                    </div>

                    {/* 5. Options List (Text List Style) */}
                    <div className="space-y-3">
                        {options.map((option, idx) => {
                             let rowStyle = "text-white hover:bg-white/5"; // default
                             let circleStyle = "bg-white/10 text-white/40 border-white/10";

                             if (status === 'correct' && option.id === quizTree.id) {
                                 rowStyle = "text-[#c4f20d]";
                                 circleStyle = "bg-[#c4f20d] text-black border-[#c4f20d] font-bold";
                             } else if ((status === 'wrong' || status === 'revealed') && option.id === quizTree.id) {
                                  // Show correct answer
                                  rowStyle = "text-[#c4f20d]";
                                  circleStyle = "bg-[#c4f20d] text-black border-[#c4f20d] font-bold";
                             } else if (status === 'wrong' && option.id !== quizTree.id) {
                                 rowStyle = "text-red-500/50";
                                 circleStyle = "bg-red-500/10 text-red-500/50 border-red-500/20";
                             }

                            return (
                                <button
                                    key={option.id}
                                    onClick={() => handleAnswer(option.id)}
                                    disabled={status !== 'ready'}
                                    className={`w-full flex items-center gap-4 p-2 rounded-lg transition-all group ${rowStyle}`}
                                >
                                    {/* Number Circle */}
                                    <div className={`size-8 rounded-full border flex items-center justify-center text-xs transition-colors shrink-0 ${circleStyle}`}>
                                        {idx + 1}
                                    </div>
                                    
                                    {/* Text */}
                                    <span className="text-base font-bold tracking-tight text-left flex-1 truncate">
                                        {option.name}
                                    </span>

                                    {/* Status Icon */}
                                    {status === 'correct' && option.id === quizTree.id && <CheckCircle className="size-5 text-[#c4f20d] animate-in zoom-in" />}
                                    {status === 'wrong' && option.id !== quizTree.id && <XCircle className="size-5 text-red-500/50" />}
                                </button>
                            );
                        })}
                    </div>

                </div>



                {/* Popup Overlay for Answer (Text Content) */}
                {(status === 'correct' || status === 'revealed') && isPopupOpen && (
                     <div className="absolute top-[20%] left-6 right-6 bg-[#1A1C0F]/95 backdrop-blur-xl border border-[#c4f20d]/30 rounded-2xl p-6 shadow-2xl z-50 animate-in zoom-in-95 fade-in duration-300">
                        <button 
                            onClick={() => setIsPopupOpen(false)}
                            className="absolute top-4 right-4 p-2 text-white/50 hover:text-white transition-colors"
                        >
                            <X className="size-5" />
                        </button>
                        
                        <div className="flex flex-col gap-3">
                            <div className="flex items-center gap-2 mb-1">
                                <Info className="size-5 text-[#c4f20d]" />
                                <span className="text-[#c4f20d] text-xs font-bold uppercase tracking-wider">
                                    {status === 'correct' ? '정답입니다!' : '정답 확인'}
                                </span>
                            </div>
                            <h3 className="text-xl font-bold text-white leading-tight">
                                {quizTree.name} 
                                <span className="text-sm font-normal text-white/50 ml-2 italic">{quizTree.scientific_name}</span>
                            </h3>
                            <div className="h-px w-full bg-white/10 my-1" />
                            <p className="text-sm text-white/80 leading-relaxed max-h-[200px] overflow-y-auto custom-scrollbar">
                                {quizTree.description || '상세 설명이 없습니다.'}
                            </p>
                            
                            <div className="mt-2 pt-2 flex justify-end">
                                <button 
                                    onClick={() => setIsPopupOpen(false)}
                                    className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-bold transition-colors"
                                >
                                    닫기
                                </button>
                            </div>
                        </div>
                     </div>
                )}
            </div>
        )}

      </main>
      
    </div>
  );
}
