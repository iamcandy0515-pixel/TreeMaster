"use client";

import React, { useEffect, useState } from 'react';
import { UserService } from '@/lib/user-service';
import { SettingsService } from '@/lib/settings-service';
import { User } from '@/types/db';
import { CheckCircle, XCircle, Clock, Search, ArrowLeft, KeyRound, RefreshCw, Save, User as UserIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function UserApprovalPage() {
    // Users State
    const [users, setUsers] = useState<User[]>([]);
    const [loadingUsers, setLoadingUsers] = useState(true);
    
    // Access Code State
    const [accessCode, setAccessCode] = useState("");
    const [loadingSettings, setLoadingSettings] = useState(true);
    const [savingSettings, setSavingSettings] = useState(false);

    const router = useRouter();

    useEffect(() => {
        loadUsers();
        loadSettings();
    }, []);

    const loadSettings = async () => {
        setLoadingSettings(true);
        const code = await SettingsService.getAccessCode();
        setAccessCode(code);
        setLoadingSettings(false);
    };

    const handleSaveSettings = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!accessCode.trim()) return alert("코드를 입력해주세요.");
        
        setSavingSettings(true);
        try {
            await SettingsService.updateAccessCode(accessCode.trim());
            alert("입장 코드가 저장되었습니다.");
        } catch (e) {
            console.error(e);
            alert("저장 실패");
        } finally {
            setSavingSettings(false);
        }
    };

    const loadUsers = async () => {
        setLoadingUsers(true);
        try {
            const list = await UserService.getAllUsers();
            setUsers(list);
        } catch (e) {
            console.error(e);
            alert("사용자 목록을 불러오지 못했습니다.");
        } finally {
            setLoadingUsers(false);
        }
    };

    const handleStatusUpdate = async (userId: string, status: 'approved' | 'rejected') => {
        if (!confirm(`${status === 'approved' ? '승인' : '거절'} 하시겠습니까?`)) return;
        
        try {
            await UserService.updateUserStatus(userId, status);
            // Optimistic update or reload
            setUsers(prev => prev.map(u => u.id === userId ? { ...u, status } : u));
        } catch (e) {
            console.error(e);
            alert("처리 실패");
        }
    };

    return (
        <div className="min-h-screen bg-[#0a0b06] text-white p-6 md:p-12 font-sans">
             <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                     <button onClick={() => router.push('/admin')} className="p-2 rounded-full hover:bg-white/10">
                        <ArrowLeft className="size-6"/>
                     </button>
                     <h1 className="text-3xl font-bold font-display">사용자 및 입장 관리</h1>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                    {/* 1. Access Code Input */}
                    <div className="bg-[#1e2210] border border-white/10 rounded-2xl p-6 md:p-8 h-full">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="size-10 rounded-full bg-[#c4f20d]/20 flex items-center justify-center text-[#c4f20d]">
                                <KeyRound className="size-5" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold">입장 코드 설정</h2>
                                <p className="text-white/40 text-sm">앱 접속 시 필요한 비밀번호입니다.</p>
                            </div>
                        </div>

                        <form onSubmit={handleSaveSettings} className="space-y-4">
                            <div className="flex gap-2">
                                <Input 
                                    value={accessCode}
                                    onChange={(e) => setAccessCode(e.target.value)}
                                    placeholder="예: TREE2024"
                                    className="h-12 text-lg font-mono bg-black/20 border-white/10"
                                />
                                <Button 
                                    type="button" 
                                    variant="outline" 
                                    onClick={() => setAccessCode(Math.random().toString(36).substring(2, 8).toUpperCase())}
                                    className="h-12 w-12 p-0 border-white/10 text-white/60 hover:text-white"
                                    title="랜덤 생성"
                                >
                                    <RefreshCw className="size-5" />
                                </Button>
                            </div>
                            
                            <div className="flex justify-end pt-4">
                                <Button 
                                    type="submit" 
                                    className="bg-[#c4f20d] text-black hover:bg-[#b0d90b] font-bold h-12 px-8 w-full md:w-auto"
                                    disabled={savingSettings || loadingSettings}
                                >
                                    {savingSettings ? "저장 중..." : "설정 저장"}
                                    <Save className="ml-2 size-4" />
                                </Button>
                            </div>
                        </form>
                    </div>

                    {/* 2. App Access QR Code */}
                    <div className="bg-[#1e2210] border border-white/10 rounded-2xl p-6 md:p-8 h-full flex flex-col">
                        <div className="flex items-center gap-3 mb-6">
                             <div className="size-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                                <span className="font-bold text-xs">QR</span>
                            </div>
                            <div>
                                <h2 className="text-lg font-bold">앱 접속 QR 코드</h2>
                                <p className="text-white/40 text-sm">사용자가 이 코드를 스캔하면 앱이 열립니다.</p>
                            </div>
                        </div>

                        <div className="flex-1 flex flex-col items-center justify-center gap-4">
                            <div className="bg-white p-4 rounded-xl shadow-lg">
                                {/* Safe Hydration Check for window.location */}
                                {typeof window !== 'undefined' ? (
                                    <img 
                                        src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(window.location.origin)}`}
                                        alt="App Entry QR"
                                        className="size-32 md:size-40"
                                    />
                                ) : (
                                    <div className="size-32 md:size-40 bg-gray-200 animate-pulse rounded" />
                                )}
                            </div>
                            <div className="flex gap-2 w-full">
                                <Button 
                                    variant="outline" 
                                    className="flex-1 border-white/10 hover:bg-white/5 text-xs"
                                    onClick={() => {
                                        navigator.clipboard.writeText(window.location.origin);
                                        alert("앱 주소가 복사되었습니다.");
                                    }}
                                >
                                    주소 복사
                                </Button>
                                <Button 
                                    className="flex-1 bg-blue-500 text-white hover:bg-blue-400 text-xs font-bold"
                                    onClick={async () => {
                                        if (typeof window === 'undefined') return;
                                        try {
                                            const response = await fetch(`https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(window.location.origin)}`);
                                            const blob = await response.blob();
                                            const url = window.URL.createObjectURL(blob);
                                            const a = document.createElement('a');
                                            a.href = url;
                                            a.download = `TreeMaster_App_QR.png`;
                                            document.body.appendChild(a);
                                            a.click();
                                            document.body.removeChild(a);
                                            window.URL.revokeObjectURL(url);
                                        } catch(e) { alert("다운로드 실패"); }
                                    }}
                                >
                                    이미지 저장
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* User List */}
                <div>
                     <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <UserIcon className="text-[#c4f20d] size-5" />
                        등록 사용자 목록 ({users.length})
                     </h2>
                     <div className="bg-[#1e2210] border border-white/10 rounded-2xl overflow-hidden">
                        {users.length === 0 ? (
                            <div className="p-8 text-center text-white/40">등록된 사용자가 없습니다.</div>
                        ) : (
                            <div className="divide-y divide-white/5">
                                {users.map(user => (
                                    <div key={user.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
                                        <div>
                                            <p className="font-bold text-lg text-white">{user.name}</p>
                                            <p className="text-white/60 text-sm flex gap-2">
                                                <span>{user.phone}</span>
                                                <span>•</span>
                                                <span>{user.email || '이메일 없음'}</span>
                                            </p>
                                            <p className="text-white/20 text-xs mt-1">
                                                가입일: {new Date(user.created_at).toLocaleString()}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {user.status === 'rejected' ? (
                                                <div className="flex items-center gap-2">
                                                    <span className="text-red-500 text-sm font-bold flex items-center gap-1 bg-red-500/10 px-3 py-1 rounded-full">
                                                        <XCircle className="size-3" /> 차단됨
                                                    </span>
                                                    <button 
                                                        onClick={() => handleStatusUpdate(user.id, 'approved')}
                                                        className="text-white/40 hover:text-white text-xs underline"
                                                    >
                                                        해제
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[#c4f20d] text-sm font-bold flex items-center gap-1 bg-[#c4f20d]/10 px-3 py-1 rounded-full">
                                                        <CheckCircle className="size-3" /> 정상
                                                    </span>
                                                    <button 
                                                        onClick={() => handleStatusUpdate(user.id, 'rejected')}
                                                        className="text-white/40 hover:text-red-400 text-xs underline"
                                                    >
                                                        차단
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                     </div>
                </div>
             </div>
        </div>
    );
}
