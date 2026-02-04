# 📜 Tree Master 핵심 설계 제약 조건 (Core Development Constraints)

이 문서는 개발 단계에서 간과하기 쉽지만, 프로젝트의 품질과 확장성을 위해 **기획 및 코딩 시작 전 반드시 준수해야 하는 강제 제약 조건**을 정의합니다.

---

## 1. 🎨 시각적 설계 제약 (Design Guardrails)

- **금지 색상 (The Purple Ban):** 보라색, 인디고, 바이올렛 계열의 색상은 사용자가 명시적으로 요청하지 않는 한 **절대로 사용하지 않는다.** (UX 오디트 탈락 대상)
- **입체감 확보 (Anti-Flat Design):** 모든 카드형 UI나 주요 버튼은 단순한 Flat 디자인을 배제하고, `Shadow`, `Gradient`, `Glassmorphism` 중 최소 하나를 조합하여 시각적 깊이(Depth)를 가져야 한다.
- **가독성 박스 (The Prose Rule):** 어떠한 텍스트 영역도 한 줄의 길이가 75자를 넘지 않도록 `max-w-prose` 또는 고정 너비를 강제한다.

## 2. ⚡ 성능 및 데이터 설계 제약 (Architecture Constraints)

- **No More Waterfalls:**
    - 신규 페이지 구현 시, 부모 컴포넌트에서 데이터를 가져오고 자식에서 또 가져오는 순차적 페칭을 금지한다.
    - 반드시 단일 Join 쿼리(Supabase Select)를 사용하거나 `Promise.all`로 병렬 처리한다.
- **이미지 최적화 강제:**
    - 모든 `<img>` 태그 사용을 금지하며, 반드시 `next/image`를 사용한다.
    - 모든 목록형 이미지에는 `sizes` 속성을, LCP 대상 이미지에는 `priority` 속성을 기획 단계에서 확정한다.
- **상태의 원자성 (Atomic Updates):**
    - 포인트, 조회수, 레벨 등 '수치'와 관련된 모든 업데이트는 클라이언트 측 계산 후 저장(`read-modify-write`)을 금지한다.
    - 반드시 이전에 정의된 RPC(PostgreSQL Function)를 통해서만 숫자를 가감한다.

## 3. 🛡️ 운영 및 데이터 보호 제약 (Data Safety)

- **데이터 잠금 (Data Locking Protocol):**
    - 수목 데이터(`trees`) 수정 로직 구현 시, `is_locked` 상태를 반드시 먼저 체크하고 잠금 시 수정을 거부하는 방어 로직을 서비스 레이어에서 강제한다.
- **RLS First:**
    - 새로운 테이블 생성 시, `RLS(Row Level Security)` 정책을 작성하기 전까지는 어떠한 API 연동 코드도 작성하지 않는다.
- **환경 변수 가드:**
    - 클라이언트 사이드 코드에서 `process.env`를 직접 호출하는 대신, 반드시 `lib/env.ts`를 통해 검증된 값만 사용한다.

## 4. 🧠 인지 부하 및 UX 제약 (Cognitive Constraints)

- **힉의 법칙 (Hick's Law):**
    - 내비게이션이나 메뉴 카테고리가 7개를 초과할 경우, 반드시 그룹화하거나 점진적 노출(Progressive Disclosure) 방식으로 재설계한다.
- **피츠의 법칙 (Fitts's Law):**
    - 모든 인터랙티브 요소(버튼, 링크)의 히트 영역은 모바일 환경을 고려하여 최소 `44x44px` 이상을 확보한다.
- **Socratic Gate:**
    - 새로운 핵심 기능을 개발하기 전, "이것이 사용자에게 주는 가치가 무엇인가?", "대안은 없는가?"에 대한 3가지 자문자답(또는 파트너와 상의)을 선행한다.

## 5. 🤖 AI 협업 및 코드 품질 (Quality Constraints)

- **Clean Code (Pragmatic):**
    - 불필요한 주석을 지양하되, `UX Audit Signal`과 같이 도구 검증을 위한 특수 주석은 규정된 위치에 반드시 명시한다.
    - 스타일 수정 시 `diff` 기반 수정을 우선하며, 전체 파일을 다시 쓰는 행위를 지양한다.
- **한국어 대응:**
    - 모든 사용자 대면 텍스트와 통신은 한국어를 기본으로 하되, 시스템 내부 변수와 주석(Signal 제외)은 영문을 사용한다.

---

**위 제약 조건을 위반하는 코드는 프로덕션 빌드에 포함될 수 없으며, 코드 리뷰 시 즉각적인 반려 대상이 된다.**
