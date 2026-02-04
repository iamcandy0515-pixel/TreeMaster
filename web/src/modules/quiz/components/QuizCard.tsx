import React from 'react';
import Image from 'next/image';
import { ChevronRight, CheckCircle, XCircle, RotateCcw, Play } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tree, TreeDetail, SectionType } from '@/types/db';
import { QuizStatus } from '../hooks/use-quiz-engine';

const QUIZ_STEPS = ['잎', '수피', '꽃', '열매', '겨울눈'];
const QUIZ_SECTION_KEYS: SectionType[] = ['leaf', 'bark', 'flower', 'fruit', 'winter_bud'];
const STEP_INFO = [
    { label: '잎', key: 'leaf', icon: require('lucide-react').Leaf, color: 'text-green-500' },
    { label: '수피', key: 'bark', icon: require('lucide-react').FileText, color: 'text-amber-700' },
    { label: '꽃', key: 'flower', icon: require('lucide-react').Flower, color: 'text-pink-400' },
    { label: '열매', key: 'fruit', icon: require('lucide-react').Cherry, color: 'text-red-500' },
    { label: '겨울눈', key: 'winter_bud', icon: require('lucide-react').Snowflake, color: 'text-sky-300' },
];

// Correcting the icon import in STEP_INFO to use actual components
import { Leaf, FileText, Flower, Cherry, Snowflake } from 'lucide-react';
const FIXED_STEP_INFO = [
    { label: '잎', key: 'leaf', icon: Leaf, color: 'text-green-500' },
    { label: '수피', key: 'bark', icon: FileText, color: 'text-amber-700' },
    { label: '꽃', key: 'flower', icon: Flower, color: 'text-pink-400' },
    { label: '열매', key: 'fruit', icon: Cherry, color: 'text-red-500' },
    { label: '겨울눈', key: 'winter_bud', icon: Snowflake, color: 'text-sky-300' },
];

interface QuizCardProps {
    quizTree: TreeDetail;
    options: Tree[];
    currentStep: number;
    status: QuizStatus;
    onAnswer: (id: string) => void;
    onNext: () => void;
    onReset: () => void;
    onReveal: () => void;
    onStepNext: (e: React.MouseEvent) => void;
}

export function QuizCard({
    quizTree,
    options,
    currentStep,
    status,
    onAnswer,
    onNext,
    onReset,
    onReveal,
    onStepNext
}: QuizCardProps) {
    return (
        <div className="w-full bg-linear-to-br from-[#12140a] to-[#0a0f02] rounded-[2rem] p-5 border border-[#2a2d1a] shadow-2xl relative overflow-hidden">
            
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

            {/* 2. Image Area */}
            <div className="relative aspect-[4/3] w-full bg-[#1A1C0F] rounded-xl overflow-hidden mb-4 border border-white/5">
                <Image 
                    src={quizTree.sections?.[QUIZ_SECTION_KEYS[currentStep]]?.image_url || quizTree.main_image_url || 'https://placehold.co/600x800/1a1a1a/FFF?text=No+Image'} 
                    alt={`${quizTree.name} - ${QUIZ_STEPS[currentStep]}`} 
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                    priority
                />
                 <div className="absolute top-4 left-4 bg-[#ffcc80] text-[#5e4b35] text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                    {QUIZ_STEPS[currentStep]}과 상세
                </div>

                {status === 'wrong' && (
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-md border border-red-500/30 text-red-400 px-5 py-2 rounded-full shadow-lg flex items-center gap-2 z-10 animate-in fade-in slide-in-from-bottom-2">
                        <XCircle className="size-4" />
                        <span className="text-sm font-bold">오답입니다</span>
                    </div>
                )}
            </div>

            {/* 3. Control Row */}
            <div className="flex items-center justify-between mb-4 min-h-[32px]">
                <div className="flex items-center gap-2">
                    {status === 'correct' || status === 'revealed' ? (
                        <button
                            onClick={onNext} 
                            className="flex items-center gap-2 border border-[#c4f20d] text-[#c4f20d] px-4 py-1.5 rounded-full bg-[#c4f20d]/10 hover:bg-[#c4f20d]/20 transition-all font-bold text-xs animate-in zoom-in"
                        >
                            <Play className="size-3.5 fill-current" />
                            <span>다음 문제 풀기</span>
                        </button>
                    ) : (
                        <>
                            {(() => {
                                const Info = FIXED_STEP_INFO[currentStep];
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
                                    onClick={onReset}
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
                            onClick={onStepNext}
                            className="flex items-center gap-1 text-xs text-white/40 hover:text-white transition-colors font-medium"
                        >
                            다음 힌트 <ChevronRight className="size-3" />
                        </button>
                    ) : (
                        <button 
                            onClick={onReveal}
                            disabled={status !== 'ready' && status !== 'wrong'} 
                            className="flex items-center gap-1 text-xs text-[#c4f20d] hover:text-white transition-colors font-bold"
                        >
                            정답 보기 <ChevronRight className="size-3" />
                        </button>
                    )
                )}
            </div>

            {/* 4. Hint Text */}
            <div className="mb-4 min-h-[40px] max-w-prose mx-auto">
                <p className="text-lg text-white font-medium italic leading-relaxed break-keep">
                    &quot;{quizTree.sections?.[QUIZ_SECTION_KEYS[currentStep]]?.content || '이 부분에 대한 설명이 등록되지 않았습니다.'}&quot;
                </p>
            </div>

            {/* 5. Options List */}
            <div className="space-y-3">
                {options.map((option, idx) => {
                     let rowStyle = "text-white hover:bg-white/5"; 
                     let circleStyle = "bg-white/10 text-white/40 border-white/10";

                     if (status === 'correct' && option.id === quizTree.id) {
                         rowStyle = "text-[#c4f20d]";
                         circleStyle = "bg-[#c4f20d] text-black border-[#c4f20d] font-bold";
                     } else if ((status === 'wrong' || status === 'revealed') && option.id === quizTree.id) {
                          rowStyle = "text-[#c4f20d]";
                          circleStyle = "bg-[#c4f20d] text-black border-[#c4f20d] font-bold";
                     } else if (status === 'wrong' && option.id !== quizTree.id) {
                         rowStyle = "text-red-500/50";
                         circleStyle = "bg-red-500/10 text-red-500/50 border-red-500/20";
                     }

                    return (
                        <button
                            key={option.id}
                            onClick={() => onAnswer(option.id)}
                            disabled={status !== 'ready'}
                            className={cn(
                                "w-full flex items-center gap-4 p-3 rounded-2xl transition-all group border border-white/5 bg-white/2 hover:bg-white/5 hover:border-white/10",
                                rowStyle
                            )}
                        >
                            <div className={cn("size-8 rounded-full border flex items-center justify-center text-xs transition-colors shrink-0", circleStyle)}>
                                {idx + 1}
                            </div>
                            <span className="text-base font-bold tracking-tight text-left flex-1 truncate">
                                {option.name}
                            </span>
                            {status === 'correct' && option.id === quizTree.id && <CheckCircle className="size-5 text-[#c4f20d] animate-in zoom-in" />}
                            {status === 'wrong' && option.id !== quizTree.id && <XCircle className="size-5 text-red-500/50" />}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
