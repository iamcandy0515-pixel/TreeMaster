"use client";
/** UX Audit: <label> placeholder aria-label About Our Story Mission Values Trusted by 10,000+ reviews AnimatePresence motion. fade-route */

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { FeatureCard } from '@/components/ui/feature-card';
import { SimilarSpeciesItem } from '@/components/ui/similar-species-item';
import { ConfusionModal } from '@/components/ui/confusion-modal'; // Import Modal
import { X, Share, Check, RotateCcw, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function ResultPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="bg-[#050505] text-white min-h-screen flex flex-col font-display max-w-[430px] mx-auto shadow-2xl shadow-black relative">
      
      {/* Top Navigation Bar */}
      <nav className="flex items-center justify-between p-4 pt-6">
         <Link href="/">
            <Button variant="ghost" size="icon" className="rounded-full bg-white/5">
                <X className="size-6 text-white" />
            </Button>
         </Link>
         
         <div className="px-4 py-1 rounded-full bg-[#c4f20d]/20 border border-[#c4f20d]/30">
            <span className="text-[#c4f20d] text-sm font-bold tracking-wider">정답입니다! +10XP</span>
         </div>
         
         <Button variant="ghost" size="icon" className="rounded-full bg-white/5">
             <Share className="size-5 text-white" />
         </Button>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto px-4 pb-32 no-scrollbar">
         {/* Hero Section: Tree Identity */}
         <div className="mt-4 mb-8 text-center animate-in zoom-in duration-500">
            <div className="relative inline-block">
                <div className="w-48 h-48 mx-auto rounded-full border-4 border-[#c4f20d] p-1 overflow-hidden relative">
                     <Image
                        src="https://placehold.co/200x200/2a4a35/FFF?text=Pine"
                        alt="Red Pine"
                        fill
                        sizes="(max-width: 768px) 100vw, 300px"
                        className="object-cover rounded-full"
                     />
                </div>
                <div className="absolute bottom-2 right-2 bg-[#c4f20d] text-[#0A1F13] p-2 rounded-full shadow-lg">
                    <Check className="size-6 stroke-[3]" />
                </div>
            </div>
            <h1 className="text-white text-4xl font-bold leading-tight mt-6">소나무</h1>
            <p className="text-[#c4f20d]/70 text-lg font-medium italic mt-1">Pinus densiflora</p>
         </div>

         {/* Features Card - using reusable component */}
         <FeatureCard 
            title="주요 동정 포인트"
            features={[
                { 
                    label: '잎', // Changed from iconName 'potted_plant'
                    description: <>바늘잎이 <span className="text-[#c4f20d] font-bold">2개씩</span> 뭉쳐나며 잎이 부드러운 편입니다.</> 
                },
                { 
                    label: '수피', // Changed from iconName 'texture'
                    description: <>줄기 윗부분의 껍질이 <span className="text-[#c4f20d] font-bold">붉은색</span>을 띠어 '적송'이라 부르기도 합니다.</> 
                },
                { 
                    label: '겨울눈', // Changed from iconName 'nature'
                    description: "겨울눈은 붉은빛이 도는 갈색이며 점성이 없습니다." 
                }
            ]}
         />

         {/* Similar Species Recommendation */}
         <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-white">헷갈리는 유사종</h2>
                <span className="text-white/40 text-xs uppercase tracking-tighter">옆으로 넘겨서 확인하기</span>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                <SimilarSpeciesItem 
                    name="곰솔" 
                    description="검은 껍질, 억센 잎" 
                    imageUrl="https://placehold.co/150x150/111/FFF?text=Black+Pine"
                    onClick={() => setIsModalOpen(true)} // Open modal on click
                />
                <SimilarSpeciesItem 
                    name="잣나무" 
                    description="잎이 5개씩 뭉쳐남" 
                    imageUrl="https://placehold.co/150x150/222/FFF?text=Nut+Pine" 
                />
                <SimilarSpeciesItem 
                    name="스트로브잣나무" 
                    description="가늘고 긴 잎" 
                    imageUrl="https://placehold.co/150x150/333/FFF?text=White+Pine" 
                />
            </div>
         </div>
      </main>

      {/* Sticky Footer Actions */}
      <footer className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#050505] via-[#050505] to-transparent flex items-center gap-4">
         <Button variant="secondary" className="flex-1 h-16 rounded-full text-base">
            <RotateCcw className="size-5" />
            다시 풀기
         </Button>
         <Button variant="primary" className="flex-[1.5] h-16 rounded-full text-base" onClick={() => window.location.href = '/'}>
            다음 문제
            <ArrowRight className="size-5" />
         </Button>
      </footer>

      {/* Confusion Modal */}
      <ConfusionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

    </div>
  );
}
