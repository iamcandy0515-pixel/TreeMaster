"use client";

import React, { useState, useCallback } from 'react';
import { CloudUpload, ImageIcon, Loader2, X, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { TreeService } from '@/lib/tree-service';
import Image from 'next/image';

interface DraggableImageUploadProps {
    value: string | null;
    onChange: (url: string) => void;
    label?: string;
    className?: string;
}

export function DraggableImageUpload({ value, onChange, label, className }: DraggableImageUploadProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [preview, setPreview] = useState<string | null>(null);

    const handleUpload = async (file: File) => {
        if (!file.type.startsWith('image/')) {
            alert('이미지 파일만 업로드 가능합니다.');
            return;
        }

        try {
            setUploading(true);
            
            // Create local preview immediately
            const localPreview = URL.createObjectURL(file);
            setPreview(localPreview);

            const url = await TreeService.uploadImage(file);
            onChange(url);
            setPreview(null); // Clear local preview once public URL is available
        } catch (error) {
            console.error('Upload failed:', error);
            alert('업로드 중 오류가 발생했습니다.');
            setPreview(null);
        } finally {
            setUploading(false);
        }
    };

    const onDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const onDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const onDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        
        const file = e.dataTransfer.files?.[0];
        if (file) {
            handleUpload(file);
        }
    }, []);

    const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            handleUpload(file);
        }
    };

    const currentImage = preview || value;

    return (
        <div className={cn("space-y-2", className)}>
            {label && <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">{label}</label>}
            
            <div
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                className={cn(
                    "relative group h-48 rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center overflow-hidden bg-slate-50/50",
                    isDragging 
                        ? "border-emerald-500 bg-emerald-50/50" 
                        : "border-slate-200 hover:border-slate-300 hover:bg-slate-50",
                    currentImage && "border-solid border-slate-100"
                )}
            >
                {currentImage ? (
                    <>
                        <Image 
                            src={currentImage} 
                            alt="Upload preview" 
                            fill 
                            sizes="300px"
                            unoptimized={currentImage.startsWith('blob:')}
                            className={cn(
                                "object-contain p-2 transition-opacity duration-300",
                                uploading ? "opacity-30" : "opacity-100"
                            )} 
                        />
                        
                        {/* Overlay when hovering existing image */}
                        <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                             <label className="cursor-pointer bg-white text-slate-900 px-4 py-2 rounded-xl text-xs font-bold shadow-lg hover:scale-105 transition-transform">
                                사진 교체
                                <input type="file" className="hidden" accept="image/*" onChange={onFileChange} />
                             </label>
                             <button 
                                onClick={() => onChange('')}
                                className="bg-red-500 text-white p-2 rounded-xl shadow-lg hover:scale-110 transition-transform"
                             >
                                <X className="size-4" />
                             </button>
                        </div>
                    </>
                ) : (
                    <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer p-6">
                        <div className="size-12 rounded-2xl bg-white shadow-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                            <CloudUpload className="size-6 text-emerald-600" />
                        </div>
                        <p className="text-sm font-bold text-slate-700">이미지를 드래그하거나 클릭하세요</p>
                        <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-tighter">PNG, JPG, WEBP (Max 5MB)</p>
                        <input type="file" className="hidden" accept="image/*" onChange={onFileChange} />
                    </label>
                )}

                {/* Uploading State Overlay */}
                {uploading && (
                    <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex flex-col items-center justify-center gap-3 animate-in fade-in duration-300">
                        <div className="relative">
                            <Loader2 className="size-10 text-emerald-500 animate-spin" />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="size-2 bg-emerald-500 rounded-full animate-pulse" />
                            </div>
                        </div>
                        <p className="text-xs font-black text-emerald-600 uppercase tracking-widest animate-pulse">Uploading...</p>
                    </div>
                )}

                {/* Dragging State Indicator */}
                {isDragging && (
                    <div className="absolute inset-0 border-2 border-emerald-500 bg-emerald-500/10 pointer-events-none flex items-center justify-center">
                        <div className="bg-white px-6 py-3 rounded-2xl shadow-2xl border border-emerald-100 flex items-center gap-3 animate-bounce">
                            <CheckCircle2 className="size-5 text-emerald-500" />
                            <span className="text-sm font-bold text-slate-800">여기에 놓으세요!</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
