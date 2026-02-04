import { useState, useEffect, useCallback } from 'react';
import { TreeService } from '@/lib/tree-service';
import { UserService } from '@/lib/user-service';
import { Tree, TreeDetail } from '@/types/db';

export type QuizStatus = 'loading' | 'ready' | 'correct' | 'wrong' | 'revealed';

export function useQuizEngine(treeIdParam: string | null, userInfo: any, setUserInfo: (info: any) => void) {
  const [quizTree, setQuizTree] = useState<TreeDetail | null>(null);
  const [options, setOptions] = useState<Tree[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [status, setStatus] = useState<QuizStatus>('loading');
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const shuffleArray = <T,>(array: T[]): T[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  const loadQuiz = useCallback(async (id?: string) => {
    setStatus('loading');
    setIsPopupOpen(false);
    try {
      const { quizTree: targetDetail, options: quizOptions } = await TreeService.getQuizData(id || undefined);

      if (targetDetail) {
        setQuizTree(targetDetail);
        setOptions(shuffleArray(quizOptions));
        setCurrentStep(0);
        setStatus('ready');
      } else {
        setStatus('ready');
      }
    } catch (e) {
      console.error("Quiz load failed", e);
      setStatus('ready');
    }
  }, []);

  useEffect(() => {
    loadQuiz(treeIdParam || undefined);
  }, [treeIdParam, loadQuiz]);

  const handleAnswer = async (selectedId: string) => {
    if (status !== 'ready') return;
    
    if (selectedId === quizTree?.id) {
      setStatus('correct');
      setIsPopupOpen(true);
      
      if (userInfo?.id) {
        try {
          await UserService.saveProgress(userInfo.id, quizTree.id, 'quiz', true);
          const updatedUser = await UserService.addPoints(userInfo.id, 10);
          setUserInfo(updatedUser);
        } catch(e) {
          console.error("Failed to save progress", e);
        }
      }
    } else {
      setStatus('wrong');
    }
  };

  const handleNext = () => loadQuiz();
  const handleReset = () => {
    setStatus('ready');
    setOptions(prev => shuffleArray([...prev]));
  };
  const handleReveal = () => {
    setStatus('revealed');
    setIsPopupOpen(true);
  };
  const nextStep = () => {
    if (currentStep < 4) setCurrentStep(prev => prev + 1);
  };

  return {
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
  };
}
