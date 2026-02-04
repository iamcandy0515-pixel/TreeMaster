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
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanMode, setScanMode] = useState<'qr' | 'photo'>('qr');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isScanning, setIsScanning] = useState(true);
  const isStarting = useRef(false);

  useEffect(() => {
    let mounted = true;
    
    const init = async () => {
      if (isStarting.current) return;
      isStarting.current = true;
      await startCamera(mounted);
      isStarting.current = false;
    };

    init();
    
    return () => {
      mounted = false;
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startCamera = async (isMounted: boolean) => {
    try {
      // 1. Thorough cleanup of existing stream
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
      }

      let mediaStream: MediaStream | null = null;
      
      const constraints = [
        { video: { facingMode: { ideal: "environment" } } },
        { video: { facingMode: "user" } },
        { video: true }
      ];

      for (const constraint of constraints) {
        if (!isMounted) break;
        try {
          // Add a logical timeout wrap if possible, but getUserMedia itself is a promise
          mediaStream = await navigator.mediaDevices.getUserMedia(constraint);
          if (mediaStream) break; 
        } catch (e) {
          console.warn(`Camera constraint failed:`, JSON.stringify(constraint), e);
          continue;
        }
      }

      if (isMounted && mediaStream) {
        setStream(mediaStream);
        setHasPermission(true);
        setCameraError(null);
      } else if (isMounted) {
        throw new Error("Could not initialize any camera source");
      }
    } catch (err: any) {
      if (!isMounted) return;
      console.error("Camera setup failed:", err.name, err.message);
      setHasPermission(false);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setCameraError('permission');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          setCameraError('not-found');
      } else {
          setCameraError('unavailable'); 
      }
    }
  };

  // Sync stream to video element when ready
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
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
             <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center z-0">
                <Camera className="size-12 text-white/20 mb-4" />
                <p className="text-lg font-bold">
                    {cameraError === 'permission' ? '카메라 권한이 필요합니다' : '카메라를 사용할 수 없습니다'}
                </p>
                <p className="text-sm text-white/50 mt-2 whitespace-pre-wrap">
                    {cameraError === 'permission' 
                        ? '설정에서 카메라 접근을 허용해주세요.' 
                        : 'PC 환경이거나 웹캠이 꺼져있을 수 있습니다.\n하단의 셔터 버튼을 눌러 스캔을 시뮬레이션하세요.'}
                </p>
             </div>
        ) : (
            <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted
                className="absolute inset-0 w-full h-full object-cover opacity-100 z-0"
            />
        )}
        
        {/* Overlay UI */}
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pb-20 pointer-events-none">
            {scanMode === 'qr' ? (
                <>
                    <div className="relative w-64 h-64 border-2 border-[#c4f20d]/50 rounded-3xl overflow-hidden shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]">
                        <div className="absolute inset-0 flex items-center justify-center">
                            <ScanLine className="size-full text-[#c4f20d]/20 animate-pulse" />
                        </div>
                        <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-[#c4f20d] rounded-tl-xl"></div>
                        <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-[#c4f20d] rounded-tr-xl"></div>
                        <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-[#c4f20d] rounded-bl-xl"></div>
                        <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-[#c4f20d] rounded-br-xl"></div>
                    </div>
                    <p className="mt-8 text-white font-medium bg-black/50 px-4 py-2 rounded-full backdrop-blur-md animate-in slide-in-from-bottom-2 fade-in">
                        나무의 QR 코드를 스캔하세요
                    </p>
                </>
            ) : (
                <>
                    <div className="relative w-72 h-96 border border-white/20 rounded-2xl overflow-hidden shadow-[0_0_0_9999px_rgba(0,0,0,0.4)]">
                        <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-white rounded-tl-lg"></div>
                        <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-white rounded-tr-lg"></div>
                        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-white rounded-bl-lg"></div>
                        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-white rounded-br-lg"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <Camera className="size-12 text-white/20" />
                        </div>
                    </div>
                    <p className="mt-8 text-white font-medium bg-black/50 px-4 py-2 rounded-full backdrop-blur-md animate-in slide-in-from-bottom-2 fade-in">
                        나무가 잘 보이게 촬영하세요
                    </p>
                </>
            )}
        </div>

        {/* Mode Selector */}
        <div className="absolute bottom-6 left-0 w-full flex justify-center z-20 pointer-events-auto">
             <div className="flex bg-black/60 backdrop-blur-md rounded-full p-1 border border-white/10">
                 <button 
                    onClick={() => setScanMode('qr')}
                    className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all ${scanMode === 'qr' ? 'bg-[#c4f20d] text-black shadow-lg' : 'text-white/60 hover:text-white'}`}
                 >
                    QR 스캔
                 </button>
                 <button 
                    onClick={() => setScanMode('photo')}
                    className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all ${scanMode === 'photo' ? 'bg-[#c4f20d] text-black shadow-lg' : 'text-white/60 hover:text-white'}`}
                 >
                    사진 촬영
                 </button>
             </div>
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
