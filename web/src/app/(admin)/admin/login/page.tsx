"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trees, Lock, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SettingsService } from '@/lib/settings-service';

export default function AdminLoginPage() {
    const [accessCode, setAccessCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // Reusing the access code logic, but it should ideally be a separate admin_code
            const isValid = await SettingsService.verifyAccessCode(accessCode);
            
            if (isValid) {
                // Set a cookie for the middleware (demo purpose, expires in 24h)
                document.cookie = "treemaster_admin_session=true; path=/; max-age=86400; SameSite=Lax";
                router.push('/admin');
            } else {
                setError('입장 코드가 올바르지 않습니다.');
            }
        } catch (err) {
            setError('로그인 중 오류가 발생했습니다.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
            <div className="w-full max-w-md bg-white rounded-[2rem] p-10 shadow-2xl animate-in fade-in zoom-in-95 duration-500">
                <div className="flex flex-col items-center mb-8">
                    <div className="size-16 bg-emerald-100 rounded-2xl flex items-center justify-center mb-4">
                        <Trees className="size-8 text-emerald-600" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-800">Tree Master Admin</h1>
                    <p className="text-slate-500 text-sm">관리 본부에 오신 것을 환영합니다</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Admin Access Code</label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-slate-300" />
                            <Input 
                                type="password"
                                placeholder="코드를 입력하세요"
                                className="pl-12 h-14 bg-slate-50 border-slate-100 focus:bg-white transition-all text-slate-800"
                                value={accessCode}
                                onChange={(e) => setAccessCode(e.target.value)}
                                autoFocus
                            />
                        </div>
                    </div>

                    {error && (
                        <p className="text-sm text-red-500 font-medium text-center animate-shake">
                            {error}
                        </p>
                    )}

                    <Button 
                        type="submit" 
                        disabled={loading}
                        className="w-full h-14 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl gap-2 text-lg group"
                    >
                        {loading ? (
                            <Loader2 className="size-5 animate-spin" />
                        ) : (
                            <>
                                관리자 모드 시작 <ArrowRight className="size-5 group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </Button>
                </form>

                <div className="mt-8 text-center">
                    <button 
                        onClick={() => router.push('/')}
                        className="text-xs text-slate-400 hover:text-emerald-600 font-medium transition-colors"
                    >
                        일반 사용자 앱으로 돌아가기
                    </button>
                </div>
            </div>
        </div>
    );
}
