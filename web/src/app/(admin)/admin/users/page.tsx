"use client";

import React, { useState, useEffect } from 'react';
import { 
    Users, 
    Search, 
    Trophy, 
    BookOpen, 
    Calendar, 
    Mail, 
    Phone,
    MoreHorizontal,
    CheckCircle2,
    XCircle,
    Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { UserService } from '@/lib/user-service';
import { User } from '@/types/db';

interface UserWithStats extends User {
    studiedCount: number;
}

export default function AdminUsersPage() {
    const [users, setUsers] = useState<UserWithStats[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState<'all' | 'approved' | 'pending' | 'rejected'>('all');

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            setLoading(true);
            const data = await UserService.getAllUsersWithProgress();
            setUsers(data as UserWithStats[]);
        } catch (error) {
            console.error('Failed to load users', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (userId: string, status: 'approved' | 'rejected') => {
        try {
            await UserService.updateUserStatus(userId, status);
            // Update local state
            setUsers(prev => prev.map(u => u.id === userId ? { ...u, status } : u));
        } catch (error) {
            alert('상태 업데이트 중 오류가 발생했습니다.');
        }
    };

    const filteredUsers = users.filter(u => {
        const matchesSearch = 
            (u.name?.toLowerCase().includes(searchQuery.toLowerCase()) || false) ||
            (u.email?.toLowerCase().includes(searchQuery.toLowerCase()) || false) ||
            (u.phone?.includes(searchQuery) || false);
        
        const matchesStatus = filterStatus === 'all' || u.status === filterStatus;
        
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">사용자 관리</h1>
                    <p className="text-sm text-slate-500">학습 데이터 및 가입된 사용자 목록을 관리합니다.</p>
                </div>
                <div className="flex items-center gap-2 bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-100">
                    <Users className="size-5 text-emerald-600" />
                    <span className="text-sm font-bold text-emerald-700">총 {users.length}명의 학습자</span>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 flex flex-wrap gap-4 items-center justify-between">
                <div className="relative flex-1 min-w-[300px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                    <Input 
                        placeholder="이름, 이메일, 전화번호로 검색..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 h-11 bg-slate-50 border-transparent focus:bg-white focus:border-emerald-500 rounded-xl transition-all"
                    />
                </div>
                <div className="flex gap-2">
                    {(['all', 'approved', 'pending'] as const).map((status) => (
                        <button
                            key={status}
                            onClick={() => setFilterStatus(status)}
                            className={cn(
                                "px-4 py-2 rounded-lg text-xs font-bold transition-all uppercase tracking-wider",
                                filterStatus === status 
                                    ? "bg-slate-800 text-white shadow-md shadow-slate-200" 
                                    : "bg-slate-50 text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                            )}
                        >
                            {status === 'all' ? '전체' : status === 'approved' ? '승인됨' : '대기중'}
                        </button>
                    ))}
                </div>
            </div>

            {/* User Grid/Table */}
            {loading ? (
                <div className="flex flex-col items-center justify-center h-64 gap-3 bg-white rounded-2xl border border-slate-100">
                    <Loader2 className="size-8 text-emerald-500 animate-spin" />
                    <p className="text-sm text-slate-400 font-medium">사용자 정보를 불러오고 있습니다...</p>
                </div>
            ) : filteredUsers.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 gap-2 bg-white rounded-2xl border border-slate-100">
                    <Users className="size-12 text-slate-200" />
                    <p className="text-sm text-slate-400">일치하는 사용자가 없습니다.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                    {filteredUsers.map((user) => (
                        <div key={user.id} className="bg-white p-5 rounded-2xl border border-slate-100 hover:border-emerald-200 transition-all group relative overflow-hidden shadow-sm">
                            {/* Status Indicator Bar */}
                            <div className={cn(
                                "absolute left-0 top-0 bottom-0 w-1",
                                user.status === 'approved' ? "bg-emerald-500" : "bg-amber-400"
                            )} />

                            <div className="flex items-start gap-4">
                                {/* Avatar */}
                                <div className="size-14 rounded-2xl bg-slate-50 flex items-center justify-center shrink-0 border border-slate-100 group-hover:bg-emerald-50 group-hover:border-emerald-100 transition-colors">
                                    <span className="text-xl font-bold text-slate-400 group-hover:text-emerald-600">
                                        {(user.name || 'G')[0]}
                                    </span>
                                </div>

                                {/* Main Info */}
                                <div className="flex-1 min-w-0 pr-12">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="font-bold text-slate-800 truncate">{user.name || '게스트'}</h3>
                                        <span className={cn(
                                            "text-[10px] px-1.5 py-0.5 rounded font-black tracking-tighter uppercase",
                                            user.status === 'approved' ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                                        )}>
                                            {user.status === 'approved' ? 'Active' : 'Pending'}
                                        </span>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-slate-400 flex items-center gap-1.5">
                                            <Mail className="size-3" /> {user.email || 'Email missing'}
                                        </p>
                                        <p className="text-xs text-slate-400 flex items-center gap-1.5">
                                            <Phone className="size-3" /> {user.phone || 'Phone missing'}
                                        </p>
                                    </div>
                                </div>

                                {/* Quick Actions */}
                                <div className="absolute right-4 top-4 flex flex-col gap-2">
                                    {user.status === 'pending' ? (
                                        <button 
                                            onClick={() => handleStatusUpdate(user.id, 'approved')}
                                            className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-600 hover:text-white transition-all shadow-sm"
                                            title="승인하기"
                                        >
                                            <CheckCircle2 className="size-4" />
                                        </button>
                                    ) : (
                                        <button 
                                            onClick={() => handleStatusUpdate(user.id, 'rejected')}
                                            className="p-2 bg-slate-50 text-slate-400 rounded-lg hover:bg-red-50 hover:text-red-600 transition-all shadow-sm"
                                            title="승인 취소"
                                        >
                                            <XCircle className="size-4" />
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Stats Row */}
                            <div className="mt-5 grid grid-cols-3 gap-3">
                                <div className="bg-slate-50/50 rounded-xl p-3 border border-slate-50">
                                    <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                                        <Trophy className="size-3" />
                                        <span className="text-[10px] font-bold uppercase">Points</span>
                                    </div>
                                    <p className="text-sm font-bold text-slate-700">{user.points.toLocaleString()}</p>
                                </div>
                                <div className="bg-slate-50/50 rounded-xl p-3 border border-slate-50">
                                    <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                                        <BookOpen className="size-3" />
                                        <span className="text-[10px] font-bold uppercase">Studied</span>
                                    </div>
                                    <p className="text-sm font-bold text-slate-700">{user.studiedCount} Trees</p>
                                </div>
                                <div className="bg-slate-50/50 rounded-xl p-3 border border-slate-50">
                                    <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                                        <Calendar className="size-3" />
                                        <span className="text-[10px] font-bold uppercase">Joined</span>
                                    </div>
                                    <p className="text-sm font-bold text-slate-700">
                                        {new Date(user.created_at).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
