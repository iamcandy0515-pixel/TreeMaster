/**
 * 환경 변수 유효성 검사 및 타입 정의
 * 배포 전 누락된 키가 있는지 확인하여 런타임 오류 방지
 */

const requiredEnvVars = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
] as const;

export function validateEnv() {
  const missing = requiredEnvVars.filter((v) => !process.env[v]);
  
  if (missing.length > 0) {
    const errorMsg = `❌ [환경 변수 누락]: ${missing.join(', ')} 이(가) 설정되지 않았습니다. .env.local 파일을 확인하세요.`;
    console.error(errorMsg);
    
    // 개발 모드에서는 에러를 던져 즉시 알림
    if (process.env.NODE_ENV === 'development') {
      throw new Error(errorMsg);
    }
  }
}

export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL!,
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
};
