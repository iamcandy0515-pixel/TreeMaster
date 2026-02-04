"use client";

import React, { useState } from 'react';
import { Menu, X, HelpCircle, ChevronLeft, ChevronRight } from 'lucide-react'; // Changed icons to standard Lucide
import { MobileDrawer as Drawer } from '@/modules/layout';
import { QuizProgress } from '@/components/ui/quiz-progress';
import { QuizHintCard } from '@/components/ui/quiz-hint-card';
import { QuizBottomNav } from '@/components/ui/quiz-bottom-nav';
import Image from 'next/image';

const QUIZ_STEPS = ['잎', '수피', '꽃', '열매', '겨울눈'];

export default function QuizPage() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    if (currentStep < QUIZ_STEPS.length - 1) setCurrentStep(prev => prev + 1);
  };

  const handlePrev = () => {
    if (currentStep > 0) setCurrentStep(prev => prev - 1);
  };

  return (
    <div className="relative flex h-screen w-full flex-col overflow-hidden bg-[#050505] font-display text-white selection:bg-[#ccff00]/30 max-w-[430px] mx-auto shadow-2xl shadow-black">
      
      {/* Top Navigation Overlay */}
      <div className="absolute top-0 left-0 w-full z-20 px-4 pt-6 pb-4 bg-gradient-to-b from-black/80 to-transparent">
        <QuizProgress currentStep={currentStep} totalSteps={QUIZ_STEPS.length} />
        
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="size-10 rounded-full border-2 border-[#ccff00] p-0.5 overflow-hidden relative">
                     {/* Logo Placeholder */}
                     <div className="w-full h-full bg-[#ccff00] rounded-full flex items-center justify-center">
                        <span className="text-[8px] text-black font-bold">TM</span>
                     </div>
                </div>
                <div>
                    <p className="text-sm font-bold leading-none">트리 마스터</p>
                    <p className="text-[10px] text-white/60 mt-0.5">퀴즈 #124 • {QUIZ_STEPS[currentStep]}</p>
                </div>
            </div>
            
            {/* Menu Trigger */}
            <button 
                onClick={() => setIsDrawerOpen(true)}
                className="flex size-10 items-center justify-center rounded-full bg-black/20 text-white backdrop-blur-md hover:bg-black/40 transition-colors"
            >
                <Menu className="size-5" />
            </button>
        </div>
      </div>

      {/* Immersive Background Canvas */}
      <div className="relative flex-1 w-full bg-[#1a1a1a]">
         {/* Background Image with Gradient Overlay */}
         <div className="absolute inset-0 z-0">
            <Image
                src="https://placehold.co/430x932/050505/333?text=Tree+Detail" // Replace with Actual DB Image
                alt="Tree Detail"
                fill
                sizes="100vw"
                className="object-cover opacity-80"
                priority
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/90" />
         </div>

         {/* Touch Zones for Navigation */}
         <div className="absolute inset-0 z-10 flex">
            <div 
                className="w-1/3 h-full" 
                onClick={handlePrev} 
                role="button" 
                aria-label="Previous hint" 
            />
            <div 
                className="w-2/3 h-full" 
                onClick={handleNext} 
                role="button" 
                aria-label="Next hint" 
            />
         </div>

         {/* Hint Overlay (Bottom Area) */}
         <div className="absolute bottom-32 left-0 w-full px-6 z-20 flex flex-col items-center pointer-events-none">
            {/* Nav Guide */}
            <div className="flex items-center gap-2 mb-6 text-white/40 text-[10px] tracking-widest uppercase opacity-60">
                <ChevronLeft className="size-3" />
                <span>화면 좌우를 탭하여 이동</span>
                <ChevronRight className="size-3" />
            </div>

            <QuizHintCard 
                stepName={`${currentStep + 1}번째 힌트`}
                title="심장 모양의 잎 가장자리에 잔톱니가 촘촘히 있습니다." 
                description="잎 뒷면 맥 겨드랑이에 갈색 털이 있는 것이 특징입니다."
                className="pointer-events-auto"
            />
         </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-[#050505] to-transparent pt-12 z-30">
         <div className="flex flex-col gap-4">
             <button className="flex w-full h-16 items-center justify-center gap-3 rounded-full bg-[#ccff00] text-[#050505] font-bold text-lg active:scale-95 transition-transform hover:shadow-[0_0_15px_rgba(204,255,0,0.4)]">
                <HelpCircle className="size-6" />
                정답 보기
             </button>
         </div>
      </div>

      {/* Segmented Navigation Pills */}
      <div className="absolute bottom-28 left-0 w-full px-8 z-20 flex justify-center pointer-events-none">
         <QuizBottomNav currentStep={currentStep} steps={QUIZ_STEPS} />
      </div>

      {/* Drawer Overlay */}
      <Drawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />

    </div>
  );
}
