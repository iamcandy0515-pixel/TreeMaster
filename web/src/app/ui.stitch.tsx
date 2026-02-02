<!DOCTYPE html>
<html class="dark" lang="ko"><head>
<meta charset="utf-8"/>
<meta content="width=device-width, initial-scale=1.0" name="viewport"/>
<script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/>
<script id="tailwind-config">
        tailwind.config = {
            darkMode: "class",
            theme: {
                extend: {
                    colors: {
                        "primary": "#c4f20d",
                        "acid-lime": "#CCFF00",
                        "background-light": "#f8f8f5",
                        "background-dark": "#0a0b05",
                    },
                    fontFamily: {
                        "display": ["Inter", "Noto Sans KR"]
                    },
                    borderRadius: { "DEFAULT": "1rem", "lg": "2rem", "xl": "3rem", "full": "9999px" },
                },
            },
        }
    </script>
<style type="text/tailwindcss">
        .material-symbols-outlined {
            font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        }
        .active-tab-glow {
            box-shadow: 0 0 15px rgba(196, 242, 13, 0.3);
        }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .glass-morphism {
            background: rgba(18, 20, 10, 0.8);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            border: 1px solid rgba(196, 242, 13, 0.1);
        }
    </style>
<style>
        body {
            min-height: max(884px, 100dvh);
        }
    </style>
<style>
    body {
      min-height: max(884px, 100dvh);
    }
  </style>
  </head>
<body class="bg-background-light dark:bg-background-dark font-display text-white min-h-screen flex flex-col overflow-hidden relative">
<div class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
<div class="glass-morphism w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl border border-white/10 flex flex-col max-h-[90vh]">
<div class="p-6 pb-4 border-b border-white/10">
<div class="flex items-center gap-3 mb-1">
<div class="bg-primary/20 p-2 rounded-xl">
<span class="material-symbols-outlined text-primary">sync_alt</span>
</div>
<h2 class="text-lg font-bold text-white tracking-tight">산림청 KNA 연동 설정</h2>
</div>
<p class="text-xs text-[#b4ba9c]">국가생물종지식정보시스템 API 통합 관리</p>
</div>
<div class="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
<div class="space-y-3">
<label class="text-sm font-bold text-white px-1">API Key 입력</label>
<div class="relative">
<input class="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3.5 text-sm text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none" placeholder="API 인증키를 입력하세요" type="password" value="kna_api_key_secure_v2_12345"/>
<button class="absolute right-4 top-1/2 -translate-y-1/2 text-[#b4ba9c] hover:text-white">
<span class="material-symbols-outlined text-xl">visibility_off</span>
</button>
</div>
</div>
<div class="space-y-3">
<label class="text-sm font-bold text-white px-1">데이터 연동 범위</label>
<div class="grid grid-cols-1 gap-2">
<label class="flex items-center justify-between p-3.5 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors cursor-pointer group">
<span class="text-sm text-[#b4ba9c] group-hover:text-white">수목명 (국명/영문명)</span>
<input checked="" class="rounded border-white/20 bg-transparent text-primary focus:ring-primary" type="checkbox"/>
</label>
<label class="flex items-center justify-between p-3.5 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors cursor-pointer group">
<span class="text-sm text-[#b4ba9c] group-hover:text-white">학명 (Scientific Name)</span>
<input checked="" class="rounded border-white/20 bg-transparent text-primary focus:ring-primary" type="checkbox"/>
</label>
<label class="flex items-center justify-between p-3.5 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors cursor-pointer group">
<span class="text-sm text-[#b4ba9c] group-hover:text-white">분포 및 식생 정보</span>
<input class="rounded border-white/20 bg-transparent text-primary focus:ring-primary" type="checkbox"/>
</label>
<label class="flex items-center justify-between p-3.5 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors cursor-pointer group">
<span class="text-sm text-[#b4ba9c] group-hover:text-white">특징 및 도감 이미지</span>
<input class="rounded border-white/20 bg-transparent text-primary focus:ring-primary" type="checkbox"/>
</label>
</div>
</div>
<div class="flex flex-col gap-3">
<button class="w-full py-3.5 rounded-2xl border border-primary/40 text-primary text-sm font-bold hover:bg-primary/5 transition-colors flex items-center justify-center gap-2">
<span class="material-symbols-outlined text-lg">check_circle</span>
                        연동 테스트
                    </button>
<div class="flex items-center justify-between px-4 py-3 rounded-xl bg-[#1a1c0d] border border-primary/10">
<div class="flex items-center gap-2">
<div class="size-2 rounded-full bg-primary shadow-[0_0_8px_rgba(196,242,13,0.6)]"></div>
<span class="text-xs font-bold text-white">연동 성공</span>
</div>
<span class="text-[10px] text-[#b4ba9c]">마지막 동기화: 2024-05-20</span>
</div>
</div>
</div>
<div class="p-6 pt-2 grid grid-cols-2 gap-3">
<button class="py-4 rounded-2xl bg-white/5 text-white text-sm font-bold hover:bg-white/10 transition-colors">닫기</button>
<button class="py-4 rounded-2xl bg-acid-lime text-black text-sm font-black shadow-lg shadow-acid-lime/20 hover:brightness-110 transition-all">설정 저장</button>
</div>
</div>
</div>
<header class="flex items-center bg-[#12140a] border-b border-[#2a2d1a] p-4 justify-between sticky top-0 z-50">
<div class="flex items-center gap-3">
<div class="text-white flex items-center justify-center bg-[#2a2d1a] rounded-full p-2">
<span class="material-symbols-outlined">arrow_back</span>
</div>
<div>
<h2 class="text-white text-lg font-bold leading-tight tracking-tight">수목 데이터 편집기</h2>
<p class="text-[#b4ba9c] text-xs">트리 마스터 관리자 시스템</p>
</div>
</div>
<div class="flex items-center gap-2">
<button class="px-5 py-2 rounded-full border border-[#4f543b] text-white text-sm font-bold">취소</button>
<button class="px-5 py-2 rounded-full bg-primary text-black text-sm font-bold shadow-lg shadow-primary/20">저장</button>
</div>
</header>
<main class="flex-1 flex overflow-hidden opacity-50 grayscale-[0.5] pointer-events-none">
<nav class="w-20 md:w-64 bg-[#12140a] border-r border-[#2a2d1a] flex flex-col overflow-y-auto no-scrollbar shrink-0">
<div class="p-4 space-y-2">
<a class="flex items-center gap-3 p-3 rounded-xl text-[#b4ba9c] hover:bg-[#1a1c0d] transition-all" href="#">
<span class="material-symbols-outlined">info</span>
<span class="hidden md:inline text-sm font-medium">기본 정보</span>
</a>
<a class="flex items-center gap-3 p-3 rounded-xl bg-primary/10 text-primary border border-primary/20 active-tab-glow" href="#">
<span class="material-symbols-outlined">eco</span>
<span class="hidden md:inline text-sm font-bold">잎 (Leaf)</span>
</a>
<a class="flex items-center gap-3 p-3 rounded-xl text-[#b4ba9c] hover:bg-[#1a1c0d] transition-all" href="#">
<span class="material-symbols-outlined">texture</span>
<span class="hidden md:inline text-sm font-medium">수피</span>
</a>
<a class="flex items-center gap-3 p-3 rounded-xl text-[#b4ba9c] hover:bg-[#1a1c0d] transition-all" href="#">
<span class="material-symbols-outlined">local_florist</span>
<span class="hidden md:inline text-sm font-medium">꽃</span>
</a>
<a class="flex items-center gap-3 p-3 rounded-xl text-[#b4ba9c] hover:bg-[#1a1c0d] transition-all" href="#">
<span class="material-symbols-outlined">nutrition</span>
<span class="hidden md:inline text-sm font-medium">열매</span>
</a>
<a class="flex items-center gap-3 p-3 rounded-xl text-[#b4ba9c] hover:bg-[#1a1c0d] transition-all" href="#">
<span class="material-symbols-outlined">ac_unit</span>
<span class="hidden md:inline text-sm font-medium">겨울눈</span>
</a>
<div class="h-px bg-[#2a2d1a] my-4"></div>
<a class="flex items-center gap-3 p-3 rounded-xl bg-primary/10 text-primary border border-primary/20 active-tab-glow" href="#">
<span class="material-symbols-outlined text-primary">sync</span>
<span class="hidden md:inline text-sm font-bold">산림청 연동</span>
</a>
</div>
</nav>
<section class="flex-1 overflow-y-auto no-scrollbar bg-[#0a0b05] p-6">
<div class="max-w-2xl mx-auto space-y-8">
<div class="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-[#171811] border border-[#2a2d1a]">
<div class="flex flex-col gap-1">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-primary">verified</span>
<p class="text-white text-lg font-bold leading-tight">섹션 활성화</p>
</div>
<p class="text-[#b4ba9c] text-sm font-normal leading-normal">이 카테고리를 퀴즈 및 수목 도감에 노출합니다.</p>
</div>
<label class="relative flex h-[31px] w-[51px] cursor-pointer items-center rounded-full border-none bg-[#363928] p-0.5 has-[:checked]:justify-end has-[:checked]:bg-primary">
<div class="h-full w-[27px] rounded-full bg-white shadow-md"></div>
<input checked="" class="invisible absolute" type="checkbox"/>
</label>
</div>
<div class="space-y-4">
<h3 class="text-white text-lg font-bold tracking-tight px-1">잎 이미지 업로드</h3>
<div class="flex flex-col items-center gap-6 rounded-3xl border-2 border-dashed border-primary/30 bg-[#12140a]/50 px-6 py-16">
<div class="size-16 rounded-full bg-primary/10 flex items-center justify-center text-primary">
<span class="material-symbols-outlined text-4xl">cloud_upload</span>
</div>
<div class="flex max-w-[480px] flex-col items-center gap-2">
<p class="text-white text-lg font-bold tracking-tight text-center">이미지를 드래그하거나 클릭하세요</p>
</div>
</div>
</div>
</div>
</section>
<aside class="hidden lg:flex w-[400px] bg-[#12140a] border-l border-[#2a2d1a] flex-col items-center justify-center p-8 shrink-0">
<div class="relative w-full aspect-[9/19.5] max-h-[800px] bg-black rounded-[3rem] border-[8px] border-[#2a2d1a] overflow-hidden shadow-2xl ring-1 ring-[#c4f20d]/10">
<div class="absolute top-0 w-full h-10 flex justify-between items-center px-8 z-20">
<span class="text-xs font-bold text-white">9:41</span>
<div class="flex gap-1.5 items-center">
<span class="material-symbols-outlined text-xs">signal_cellular_alt</span>
<span class="material-symbols-outlined text-xs">wifi</span>
<span class="material-symbols-outlined text-xs">battery_full</span>
</div>
</div>
<div class="relative h-full w-full bg-cover bg-center" style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuDHrGAArxOBDHIvfXzn9sD_IwOecKBGrFin-bI2KnzWQ-Mr4qDnEmB92iI_EtCjjPoWRWGoRcLk0-EVodwUDwmMZvRU4otfR9LCon_mHWG8qDuR7k0Q6W5muPIpJS3_WCJyMGEEcLTv-ZqL-aBP0L1BeXcERLN5h-O-EH3CC4w_4XIeKx_r-gUXVJX9wxQuGuKHoCdvtArkHiV-DZVxFzFcVEUDabOKhdN9nJHSp8nL2-pIND0tIWp2qQGc04JHJ95MQh1IjMZtzMha');">
<div class="absolute top-12 left-0 w-full flex gap-1 px-4 z-20">
<div class="h-1 flex-1 bg-white rounded-full"></div>
<div class="h-1 flex-1 bg-white/30 rounded-full"></div>
</div>
<div class="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/40"></div>
<div class="absolute bottom-12 left-0 w-full p-6 space-y-4">
<div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary text-black text-[10px] font-black uppercase tracking-wider">
<span class="material-symbols-outlined text-sm">eco</span> 잎의 힌트
                        </div>
<h4 class="text-white text-2xl font-bold leading-tight">이 나무는 어떤 잎을<br/>가졌을까요?</h4>
</div>
</div>
</div>
</aside>
</main>

</body></html>