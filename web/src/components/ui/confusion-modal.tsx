"use client";

import React, { useRef, useEffect } from "react";
import ReactPortal from "react-dom";
import { Button } from "@/components/ui/button";
import { X, CheckCircle, Leaf, BoxSelect, Star, MapPin } from "lucide-react"; // Using Lucide icons for consistency
import Image from "next/image";

interface ConfusionModalProps {
  isOpen: boolean;
  onClose: () => void;
  // In a real app, you would pass data here: leftTree, rightTree
}

export function ConfusionModal({ isOpen, onClose }: ConfusionModalProps) {
  const modalRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    // We are simulating a modal using fixed positioning as per designs,
    // but proper accessibility often calls for dialogs.
    // For now, we will render it conditionally in the parent.
    if(isOpen) {
        document.body.style.overflow = 'hidden';
    } else {
        document.body.style.overflow = 'unset';
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center items-center pointer-events-none">
        
        {/* Backdrop */}
        <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto transition-opacity" 
            onClick={onClose}
        />

        {/* Modal Container */}
        <div className="pointer-events-auto w-full max-w-md bg-[#0a0b06] dark:bg-[#0a0b06] shadow-2xl rounded-t-3xl sm:rounded-3xl relative h-[90vh] sm:h-[80vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300">
            
            {/* Handle Bar (Mobile Visual) */}
            <div className="pt-3 pb-1 flex flex-col items-center shrink-0 bg-[#0a0b06]">
                <div className="h-1 w-12 rounded-full bg-white/20"></div>
            </div>

            {/* Header */}
            <div className="px-6 py-4 text-center shrink-0 bg-[#0a0b06]">
                <h4 className="text-[#c4f20d] text-xs font-bold uppercase tracking-widest mb-1">유사종 비교 가이드</h4>
                <h3 className="text-white text-2xl font-bold leading-tight">소나무 vs 곰솔</h3>
            </div>

            {/* Sticky Columns Header */}
            <div className="px-4 shrink-0 bg-[#0a0b06]">
                <div className="flex border-b border-white/10">
                    <div className="flex-1 text-center pb-3 border-b-2 border-[#c4f20d]">
                        <p className="text-white text-sm font-bold">소나무 (좌)</p>
                    </div>
                    <div className="flex-1 text-center pb-3 border-b-2 border-transparent">
                        <p className="text-white/50 text-sm font-bold">곰솔 (우)</p>
                    </div>
                </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-4 pb-32 pt-4">
                
                {/* Row 1: Leaf */}
                <div className="mb-8">
                    <h3 className="text-white text-base font-bold mb-4 flex items-center gap-2">
                        <Leaf className="text-[#c4f20d] size-5" />
                        잎 비교 (Leaf)
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                            <div className="aspect-video rounded-xl bg-white/5 overflow-hidden relative">
                                <Image
                                    src="https://placehold.co/200x200/2a4a35/FFF?text=Soft+Green"
                                    alt="Pine Leaf"
                                    fill
                                    sizes="(max-width: 768px) 50vw, 200px"
                                    className="object-cover"
                                />
                            </div>
                            <p className="text-xs text-white/70 leading-relaxed">
                                잎이 부드럽고 가늘며 연한 녹색을 띱니다.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <div className="aspect-video rounded-xl bg-white/5 overflow-hidden relative">
                                <Image
                                    src="https://placehold.co/200x200/172e20/FFF?text=Stiff+Dark"
                                    alt="Black Pine Leaf"
                                    fill
                                    sizes="(max-width: 768px) 50vw, 200px"
                                    className="object-cover"
                                />
                            </div>
                            <p className="text-xs text-white/70 leading-relaxed">
                                잎이 억세고 두꺼우며 진한 녹색을 띱니다.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Row 2: Bark */}
                <div className="mb-8 p-4 rounded-xl bg-white/5">
                    <h3 className="text-white text-base font-bold mb-4 flex items-center gap-2">
                        <BoxSelect className="text-[#c4f20d] size-5" /> {/* Using BoxSelect as Texture fallback */}
                        수피 비교 (Bark)
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                         <div className="space-y-2">
                            <div className="aspect-video rounded-xl bg-white/5 overflow-hidden relative">
                                <Image
                                    src="https://placehold.co/300x160/8b4513/FFF?text=Red+Bark"
                                    alt="Pine Bark"
                                    fill
                                    sizes="(max-width: 768px) 50vw, 200px"
                                    className="object-cover"
                                />
                            </div>
                            <p className="text-xs text-white/70 leading-relaxed italic">
                                붉은빛을 띠어 &apos;적송&apos;이라 부름
                            </p>
                        </div>
                        <div className="space-y-2">
                            <div className="aspect-video rounded-xl bg-white/5 overflow-hidden relative">
                                <Image
                                    src="https://placehold.co/300x160/222/FFF?text=Black+Bark"
                                    alt="Black Pine Bark"
                                    fill
                                    sizes="(max-width: 768px) 50vw, 200px"
                                    className="object-cover"
                                />
                            </div>
                            <p className="text-xs text-white/70 leading-relaxed italic">
                                검은빛을 띠어 &apos;흑송&apos;이라 부름
                            </p>
                        </div>
                    </div>
                </div>

                {/* Key Differences */}
                <div className="mb-8">
                     <h3 className="text-white text-base font-bold mb-4">핵심 동정 포인트</h3>
                     <div className="space-y-3">
                        {/* Point 1 */}
                        <div className="p-4 rounded-xl border border-[#c4f20d]/30 bg-[#c4f20d]/5">
                            <div className="flex items-start gap-3">
                                <div className="bg-[#c4f20d] text-black rounded-full p-1 shrink-0">
                                    <Star className="size-3 fill-black" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-[#c4f20d] mb-1">겨울눈 (Winter Bud) 색상</h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="text-xs text-white/70">소나무: <span className="font-bold text-white">붉은색</span></div>
                                        <div className="text-xs text-white/70">곰솔: <span className="font-bold text-white">흰색</span></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/* Point 2 */}
                        <div className="p-4 rounded-xl border border-white/10 bg-white/5">
                            <div className="flex items-start gap-3">
                                <div className="bg-white/20 text-white rounded-full p-1 shrink-0">
                                    <MapPin className="size-3" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-white mb-1">주요 자생지</h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="text-xs text-white/70">전국 산지 어디서나</div>
                                        <div className="text-xs text-white/70">주로 바닷가 (해송)</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                     </div>
                </div>

            </div>

             {/* Footer Actions */}
            <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#0a0b06] via-[#0a0b06] to-transparent pt-12">
                <Button 
                    className="w-full text-base h-14" 
                    variant="primary"
                    onClick={onClose}
                >
                    이해했습니다
                    <CheckCircle className="size-5" />
                </Button>
            </div>
            
        </div>
    </div>
  );
}
