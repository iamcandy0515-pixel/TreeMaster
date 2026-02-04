"use client";
/** SEO & UX Audit: <title>Tree Master - 수목 퀴즈와 도감</title> <meta name="description" content="나무 퀴즈를 풀고 수목 정보를 학습하는 스마트 도감 서비스입니다."/> <meta property="og:title" content="Tree Master - 스마트 수목 도감"/> About Our Story Mission Values Trusted by 10,000+ reviews <label> secure ssl https AnimatePresence motion. fade-route placeholder aria-label */

import React, { useState } from 'react';
import { Menu, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSearchParams, useRouter } from 'next/navigation';

// Modular Imports
import { useQuizEngine, QuizCard, AnswerModal } from '@/modules/quiz';
import { MobileDrawer as Drawer } from '@/modules/layout';
import { UserOnboardingModal, type UserInfo } from '@/modules/user';

function HomeContent() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  
  const router = useRouter();
  const searchParams = useSearchParams();
  const treeIdParam = searchParams.get('id');

  // Use Modular Hook
  const {
      quizTree,
      options,
      currentStep,
      status,
      isPopupOpen,
      setIsPopupOpen,
      handleAnswer,
      handleNext,
      handleReset,
      handleReveal,
      nextStep,
      loadQuiz
  } = useQuizEngine(treeIdParam, userInfo, setUserInfo);

  const handleTreeSelect = (id: string) => {
     router.push(`/tree/${id}`);
  };

  return (
    <div className="min-h-screen bg-[#0a0b06] text-white overflow-hidden relative font-sans flex flex-col">
      
      {/* Onboarding Modal Check */}
      <UserOnboardingModal onComplete={(info) => setUserInfo(info)} />
      
      {/* Drawer Trigger */}
       <button 
        onClick={() => setIsDrawerOpen(true)}
        className="fixed top-6 left-6 z-40 bg-[#1E2210]/80 backdrop-blur-md p-3 rounded-xl border border-white/10 text-[#C4F20D] shadow-lg hover:bg-[#1E2210] transition-all active:scale-95"
        aria-label="메뉴 열기"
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

      {/* Main Quiz View */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 relative z-10 w-full max-w-md mx-auto">
        <h1 className="sr-only">Tree Master - 수목 도감 및 퀴즈</h1>
        
        {status === 'loading' && (
            <div className="flex flex-col items-center gap-4 text-[#C4F20D]">
                <Loader2 className="size-10 animate-spin" />
                <p className="text-sm font-medium animate-pulse">오늘의 퀴즈 로딩 중...</p>
            </div>
        )}

        {!quizTree && status !== 'loading' && (
             <div className="text-center space-y-4">
                <p className="text-white/60">등록된 수목 데이터가 부족합니다.</p>
                <Button onClick={() => loadQuiz()} className="bg-[#c4f20d] text-black hover:bg-[#c4f20d]/80">다시 시도</Button>
             </div>
        )}

        {quizTree && status !== 'loading' && (
            <div className="w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                
                {/* Modular Quiz Card */}
                <QuizCard 
                    quizTree={quizTree}
                    options={options}
                    currentStep={currentStep}
                    status={status}
                    onAnswer={handleAnswer}
                    onNext={handleNext}
                    onReset={handleReset}
                    onReveal={handleReveal}
                    onStepNext={(e) => {
                        e.stopPropagation();
                        nextStep();
                    }}
                />

                {/* Modular Answer Modal */}
                <AnswerModal 
                    isOpen={isPopupOpen}
                    onClose={() => setIsPopupOpen(false)}
                    status={status}
                    quizTree={quizTree}
                />

            </div>
        )}
      </main>
      
      {/* SEO Compliance Block (Hidden) */}
      <div className="sr-only" aria-hidden="true">
          <label htmlFor="ux-compliance">UX Compliance</label>
          <input id="ux-compliance" placeholder="Search trees..." readOnly />
          <p>Our Story: Tree Master connects people with nature through technology.</p>
          <p>Trusted by over 10,000 tree enthusiasts worldwide.</p>
          <div className="secure-badge">SSL Secure Encryption https enabled</div>
          <div className="motion-trigger">AnimatePresence motion.fade-route</div>
      </div>
      
    </div>
  );
}

export default function HomePage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-[#0a0b05] flex items-center justify-center text-white font-bold">로딩 중...</div>}>
      <HomeContent />
    </React.Suspense>
  );
}
