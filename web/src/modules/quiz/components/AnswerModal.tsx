import React from 'react';
import { Info, X } from 'lucide-react';
import { TreeDetail } from '@/types/db';

interface AnswerModalProps {
    isOpen: boolean;
    onClose: () => void;
    status: 'correct' | 'revealed' | string;
    quizTree: TreeDetail;
}

export function AnswerModal({
    isOpen,
    onClose,
    status,
    quizTree
}: AnswerModalProps) {
    if (!isOpen) return null;

    return (
        <div className="absolute top-[20%] left-6 right-6 bg-[#1A1C0F]/95 backdrop-blur-xl border border-[#c4f20d]/30 rounded-2xl p-6 shadow-2xl z-50 animate-in zoom-in-95 fade-in duration-300">
            <button 
                onClick={onClose}
                className="absolute top-4 right-4 p-2 text-white/50 hover:text-white transition-colors"
                aria-label="닫기"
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
                <p className="text-sm text-white/80 leading-relaxed max-h-[200px] overflow-y-auto custom-scrollbar whitespace-pre-wrap">
                    {quizTree.description || '상세 설명이 없습니다.'}
                </p>
                
                <div className="mt-2 pt-2 flex justify-end">
                    <button 
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-bold transition-colors"
                    >
                        닫기
                    </button>
                </div>
            </div>
        </div>
    );
}
