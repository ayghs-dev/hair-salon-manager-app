# Vibe 프로젝트 기능 구현 현황 및 교차 검증 보고서 (Gap Analysis)

본 보고서는 Vibe 기획 명세서([vibe_specifications_doc.html](file:///c:/Users/heon1/.antigravity/ai_studio/hair%20salon%20manager/vibe_specifications_doc.html))와 현재 React 소스 코드([App.tsx](file:///c:/Users/heon1/.antigravity/ai_studio/hair%20salon%20manager/App.tsx) 및 `components/` 폴더 내 컴포넌트)를 상호 교차 비교·검증하여 구현 상태와 핵심 누락 요소를 도출한 결과입니다.

검증 에이전트(`cross_validator`)의 정밀 감사 결과, 현재의 소스 코드는 전체 기획 범위의 **약 15~20% 수준(B2C 모바일 화면 프로토타입)**에 불과하며, 실질적인 비즈니스 가치 창출과 전금법 규제 우회를 위한 **B2B 연동 및 POS 제어계 부품은 전부 누락된 상태**로 파악되었습니다.

---

## 1. 현재 적용 완료된 기능 (Implemented Features)

현재 React 코드베이스는 B2C 사용자가 모바일로 보는 "지갑 화면 및 혜택 요약" 인터페이스 중심으로 구현되어 있습니다.

| 번호 | 구현 기능명 | 관련 파일 | 구현 상세 내용 |
| :--- | :--- | :--- | :--- |
| **1** | B2C 모바일 지갑 쉘 | [App.tsx](file:///c:/Users/heon1/.antigravity/ai_studio/hair%20salon%20manager/App.tsx) | 모바일 해상도(max-w-md), 브랜드 헤더("헤어더뷰 발산역점") |
| **2** | 프리미엄 멤버십 카드 | [MembershipCard.tsx](file:///c:/Users/heon1/.antigravity/ai_studio/hair%20salon%20manager/components/MembershipCard.tsx) | Obsidian/Linen/Aurora 디자인 토큰, 등급별 배지(BLACK, PURPLE, RED) |
| **3** | 체감 혜택 요약 위젯 | [App.tsx](file:///c:/Users/heon1/.antigravity/ai_studio/hair%20salon%20manager/App.tsx) | 당월 아낀 금액 실시간 합산 및 ROI(체감 할인율 %) 계산 |
| **4** | 30일 이용 내역 타임라인 | [HistoryList.tsx](file:///c:/Users/heon1/.antigravity/ai_studio/hair%20salon%20manager/components/HistoryList.tsx) | 시술 차감액, 충전액 구분 및 정액권 유효기간 표시 |
| **5** | 선결제 등급 선택기 | [PlanSelector.tsx](file:///c:/Users/heon1/.antigravity/ai_studio/hair%20salon%20manager/components/PlanSelector.tsx) | 등급별 충전 프리셋(65만/45만/25만) 및 매핑 할인율 노출 |
| **6** | 지갑 가이드 및 규정 | [SupportSection.tsx](file:///c:/Users/heon1/.antigravity/ai_studio/hair%20salon%20manager/components/SupportSection.tsx) | 환불 정책(공정위 기준 10% 위약금), 양도 규정 등 아코디언 컴포넌트 |

---

## 2. 핵심 누락 및 추가 보완 필요 기능 (Gaps & Missing Features)

기획서상에 상세 기술되었으나, 실제 React 코드에 아직 구현되지 않은 필수 비즈니스 로직 및 화면입니다.

### ⚠️ B2B 어드민 및 차감/정산 제어기 (Critical)
* **B2B 미용실 온보딩 마법사**: 가입 시 국세청 사업자등록번호 API 실시간 인증, 멤버십 혜택 규칙 셋업 단계가 부재합니다.
* **수동 충전 입력 검증기 (Fat-Finger 방지)**: 원장이 실수로 0을 더 붙여 충전하는 사고를 막기 위한 '금액의 한글 환산 표기(예: 500,000원 입력 시 "오십만 원" 표기)'와 보너스율 세팅 계산기가 누락되었습니다.
* **시술 차감 계산기 (할인 제외 품목 분리)**: 약품, 클리닉 등 미용실 필수 할인 제외 항목을 뺀 실질 차감액 계산 로직이 없습니다.
* **환불 시뮬레이터**: 최종 환불 요청 시 10% 위약금과 기제공 보너스 소멸분을 자동 제어하는 어드민 환불 화면이 없습니다.

### 🔌 POS 이중 입력 해결 브릿지 (Critical)
* **어드민 매출 등록 대기열 (Pending Queue)**: 지갑 자동충전 건이나 시술 차감 건이 발생했을 때, 카운터 매니저가 확인하고 승인하기 위한 대기 큐(Queue) 위젯이 코드 상에 존재하지 않습니다.
* **POS 스크래퍼 (크롬 익스텐션) & 매크로 에이전트**: 헤어짱/핸드SOS 웹 DOM 정보를 긁어가거나, 카운터 PC에서 자동으로 키보드 타자를 쳐서 입력하는 브릿지 소프트웨어 스펙이 코드로 연결되지 않았습니다.

### 🔒 보안 및 전금법(EFTA) 규제 우회 조치 (High)
* **DB-level 테넌트 격리 (Row Level Security)**: 여러 미용실이 등록되었을 때 서로 잔액 데이터를 읽거나 다른 숍에서 쓰지 못하게 1:1 종속시키는 DB 아키텍처 연동부(Supabase)가 아예 존재하지 않습니다.
* **60초 보안 바코드**: 시술 시 바코드 화면 캡처 도용을 막기 위한 OTP 방식의 바코드 생성 타이머가 구현되어 있지 않습니다.
* **24시간 만료 선물 토큰**: 쿠폰 양도 시 링크의 암호화 해시 및 24시간 만료 검증 백엔드 트랜잭션 로직이 빠져 있습니다.

---

## 3. 핵심 위험 요소 분석 (Risk Analysis)

1. **전자금융거래법(전금법) 위반 위험 (Critical)**
   * 다중 매장에서 잔액을 교차 사용하거나 무제한 P2P 양도를 허용할 경우, 금융감독원 신고 대상인 '선불전자지급수단'으로 규정되어 사법 리스크가 발생합니다. 반드시 DB 구조상에서 매장별 1:1 종속(RLS) 및 양도 기능의 쿠폰화(Voucher) 처리를 코드로 보장해야 합니다.
2. **현장 디자이너의 입력 거부 (Operational)**
   * 미용실 카운터는 극도로 바쁩니다. 헤어짱에도 등록하고 Vibe 앱 어드민에도 수동으로 또 입력해야 하는 **이중 입력 허들**이 해결되지 않으면 즉각적으로 사용이 중단(Churn)됩니다. POS 크롬 익스텐션/로컬 에이전트 기능이 반드시 동작해야 제품이 존속합니다.

---

## 4. 제안하는 단계별 실행 로드맵 (Action Roadmap)

* **1단계: B2B 제어계 기능 구현 (즉시 착수 가능)**
  * [App.tsx](file:///c:/Users/heon1/.antigravity/ai_studio/hair%20salon%20manager/App.tsx) 모드 전환 스위처 추가: **B2C 모바일 지갑** ↔ **B2B 원장님/디자이너 어드민**
  * 어드민 화면 내 **[매출 등록 대기열]**, **[수동 충전 한글변환 모달]**, **[시술 차감 할인 제외 계산기]** 구현.
* **2단계: 보안 및 규제 대응 (Supabase RLS 연동)**
  * 보안 바코드 순환 렌더링, 24시간 양도 토큰 해시 구현.
  * Supabase 데이터베이스 연동 및 RLS(Row Level Security) 규칙 설계.
* **3단계: POS 스크래퍼 및 에이전트 개발**
  * Chrome Extension 백그라운드 스크립트 작성 및 로컬 키보드 매크로 가이드라인 완성.
