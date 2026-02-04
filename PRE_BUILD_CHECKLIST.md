# 🏁 Tree Master 프로덕션 빌드 전 최종 체크리스트 (Pre-Build Checklist)

본 문서는 `Tree Master` 프로젝트를 프로덕션 환경(Vercel, Supabase 등)에 배포하기 전, 안정성/성능/보안 측면에서 반드시 점검해야 할 항목을 기술합니다.

---

## 1. 🛡️ 보안 및 안정성 (Security & Reliability)

- [ ] **환경 변수 검증 (`.env`):** `NEXT_PUBLIC_SUPABASE_URL` 및 `ANON_KEY`가 Vercel 프로젝트 설정에 정확히 등록되었는가?
    - _검증:_ `npm run dev` 실행 시 `validateEnv()`가 오류 없이 통과되는지 확인.
- [ ] **데이터 정합성 (Atomic Operations):** 포인트 지급 로직이 RPC(`increment_user_points`)를 사용하는가?
    - _이유:_ 50명 동시 접속 시 Race Condition에 의한 포인트 누락 방지.
- [ ] **에러 핸들링 (Error Boundaries):** `app/error.tsx`가 존재하며, 런타임 오류 시 사용자에게 복구 버튼을 제공하는가?
- [ ] **RLS 가드 (Supabase):** 모든 테이블에 `Row Level Security`가 활성화되어 있고, 익명 사용자의 `Update/Delete` 권한이 차단되었는가?

## 2. 🚀 성능 최적화 (Performance)

- [ ] **데이터 페칭 워터폴 제거:** `TreeService`에서 Join 쿼리를 사용하여 렌더링 차단을 최소화했는가?
- [ ] **이미지 최적화 (`next/image`):**
    - 모든 `Image` 컴포넌트에 `sizes` 속성이 적용되었는가?
    - 첫 화면 LCP 이미지에 `priority` 속성이 부여되었는가?
- [ ] **번들 사이즈 점검:** `next build` 실행 시 빨간색(대용량)으로 표시되는 페이지/청크가 없는가?
- [ ] **React Compiler:** `next.config.ts`에서 `reactCompiler: true`가 활성화되어 자동 메모이제이션이 작동하는가?

## 3. ✨ 사용자 경험 및 디자인 (UX & Aesthetics)

- [ ] **보라색 사용 금지 (Purple Ban):** 모든 파일에서 보라색 계열(`purple-500`, `indigo` 등)이 제거되고 브랜드 컬러(`acid-lime`, `emerald`)로 대체되었는가?
- [ ] **로딩 경험 (Loading UX):** `app/loading.tsx`에 프리미엄 스켈레톤 디자인이 적용되어 페이지 전환 시 끊김이 없는가?
- [ ] **가독성 (Line Length):** 긴 텍스트 영역에 `max-w-prose`가 적용되어 한 줄당 45~75자 사이를 유지하는가?
- [ ] **반응형 동작:** 모바일 환경에서 텍스트가 잘리거나 버튼이 Fitts' Law(최소 44px)를 위반하지 않는가?

## 4. 🔍 SEO 및 접근성 (SEO & Accessibility)

- [ ] **메타데이터 설정:** `layout.tsx`에 `title`, `description`, `openGraph` 정보가 정확히 기입되었는가?
- [ ] **계층 구조 (Heading Hierarchy):** 각 페이지에 단 하나의 `<h1>`이 존재하며, 순차적인 태그(H2, H3)를 사용하는가?
- [ ] **접근성 (A11y):**
    - 모든 `input` 요소에 `label` 또는 `aria-label`이 있는가?
    - `prefers-reduced-motion` 미디어 쿼리가 적용되었는가?

## 5. 🏗️ 인프라 및 DB (Infrastructure)

- [ ] **DB 인덱싱 확인:** 자주 검색/필터링되는 컬럼(`status`, `tree_id`, `user_id`)에 인덱스가 생성되었는가?
- [ ] **RPC 동기화:** `increment_points_rpc.sql` 함수가 실제 Supabase DB에 반영(Run)되었는가?
- [ ] **데드 코드 제거:** 사용하지 않는 라이브러리나 `console.log`가 남아있지 않는가?

---

## 🛠️ 최종 실행 스크립트

빌드 전 다음 명령어를 순차적으로 실행하여 자동 검증을 완료하세요:

```powershell
# 1. UX 오디트 점검
python .agent/skills/frontend-design/scripts/ux_audit.py .

# 2. 통합 검증 스크립트
python .agent/scripts/checklist.py .

# 3. 실제 빌드 테스트
cd web
npm run build
```
