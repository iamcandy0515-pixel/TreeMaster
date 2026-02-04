"use client";

import { Loader2, RefreshCcw } from "lucide-react";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // 에러 로깅 서비스(예: Sentry)에 에러 전송 가능
    console.error("Critical Runtime Error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#0a0b06] flex flex-col items-center justify-center p-6 text-center">
      <div className="bg-red-500/10 p-4 rounded-full mb-6">
        <RefreshCcw className="size-12 text-red-500 animate-spin-once" />
      </div>
      <h2 className="text-2xl font-bold text-white mb-2">문제가 발생했습니다</h2>
      <p className="text-white/60 mb-8 max-w-xs">
        일시적인 오류가 발생했습니다. 아래 버튼을 눌러 다시 시도해주세요.
      </p>
      <button
        onClick={() => reset()}
        className="px-8 py-3 bg-[#C4F20D] text-black font-bold rounded-full hover:bg-[#C4F20D]/80 transition-all active:scale-95 flex items-center gap-2"
      >
        <RefreshCcw className="size-4" />
        다시 시도하기
      </button>
    </div>
  );
}
