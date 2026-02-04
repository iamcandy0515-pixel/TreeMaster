import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-screen bg-[#0a0b06] flex flex-col items-center justify-center p-6 bg-linear-to-b from-[#0a0b06] to-[#12140a]">
      <div className="relative">
        {/* Outer Glow */}
        <div className="absolute inset-0 bg-[#C4F20D]/20 blur-2xl rounded-full animate-pulse" />
        
        {/* Main Loader */}
        <div className="relative flex flex-col items-center gap-6">
          <div className="size-16 border-4 border-[#C4F20D]/10 border-t-[#C4F20D] rounded-full animate-spin shadow-[0_0_20px_rgba(196,242,13,0.3)]" />
          
          <div className="flex flex-col items-center text-center">
            <h3 className="text-[#C4F20D] font-bold text-lg tracking-widest uppercase animate-pulse">
              Tree Master
            </h3>
            <p className="text-white/40 text-[10px] font-medium tracking-[0.2em] mt-1">
              DATA LOADING...
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
