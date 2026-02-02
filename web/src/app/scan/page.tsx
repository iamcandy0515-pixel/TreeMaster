"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Camera, X, Zap, Image as ImageIcon, ScanLine, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function QRScanPage() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [is scanning, setIsScanning] = useState(true);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setHasPermission(true);
      }
    } catch (err) {
      console.error("Camera access denied", err);
      setHasPermission(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
  };

  // Mock implementation of QR detection
  // In a real app, use a library like 'jsqr' or 'react-qr-reader'
  const handleSimulateScan = () => {
    setIsScanning(false);
    setTimeout(() => {
        router.push('/result/mock-tree-id'); // Navigate to result page
    }, 800);
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col font-sans">
      
      {/* Camera Viewfinder */}
      <div className="relative flex-1 bg-black overflow-hidden">
        {hasPermission === false ? (
             <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center">
                <Camera className="size-12 text-white/20 mb-4" />
                <p className="text-lg font-bold">카메라 권한이 필요합니다</p>
                <p className="text-sm text-white/50 mt-2">설정에서 카메라 접근을 허용해주세요.</p>
             </div>
        ) : (
            <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted
                className="absolute inset-0 w-full h-full object-cover opacity-80"
            />
        )}
        
        {/* Overlay UI */}
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center">
            {/* Scan Frame */}
            <div className="relative w-64 h-64 border-2 border-[#c4f20d]/50 rounded-3xl overflow-hidden shadow-[0_0_0_9999px_rgba(0,0,0,0.6)]">
                <div className="absolute inset-0 flex items-center justify-center">
                    <ScanLine className="size-full text-[#c4f20d]/20 animate-pulse" />
                </div>
                {/* Corner Markers */}
                <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-[#c4f20d] rounded-tl-xl"></div>
                <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-[#c4f20d] rounded-tr-xl"></div>
                <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-[#c4f20d] rounded-bl-xl"></div>
                <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-[#c4f20d] rounded-br-xl"></div>
            </div>
            <p className="mt-8 text-white font-medium bg-black/50 px-4 py-2 rounded-full backdrop-blur-md">
                나무의 QR 코드를 스캔하세요
            </p>
        </div>

        {/* Top Controls */}
        <div className="absolute top-0 left-0 w-full p-6 flex items-center justify-between z-20">
            <Link href="/" className="flex size-10 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60 backdrop-blur-md border border-white/10">
                <ArrowLeft className="size-5" />
            </Link>
            <div className="flex gap-4">
                 <button className="flex size-10 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60 backdrop-blur-md border border-white/10">
                    <Zap className="size-5 text-[#c4f20d]" />
                 </button>
            </div>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="bg-black p-8 pb-10 flex items-center justify-around">
          <button className="flex flex-col items-center gap-2 text-white/50 hover:text-white transition-colors">
              <div className="p-3 rounded-full bg-white/10">
                <ImageIcon className="size-6" />
              </div>
              <span className="text-xs">앨범에서</span>
          </button>
          
          {/* Shutter Button (Simulation) */}
          <button 
            onClick={handleSimulateScan}
            className="size-20 rounded-full border-4 border-white flex items-center justify-center relative group"
          >
              <div className="size-16 rounded-full bg-white transition-transform group-active:scale-90"></div>
          </button>

          <button 
             onClick={() => router.push('/')}
             className="flex flex-col items-center gap-2 text-white/50 hover:text-white transition-colors"
          >
              <div className="p-3 rounded-full bg-white/10">
                <X className="size-6" />
              </div>
              <span className="text-xs">닫기</span>
          </button>
      </div>

    </div>
  );
}
