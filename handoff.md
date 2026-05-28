# AIMAX 스타일 AI 에이전트 가상 오피스 작동 및 구축 원리

본 문서는 AI 에이전트들이 가상 사무실 공간 내에서 실시간으로 협업하고 업무를 처리하는 화면(예: AIMAX 대시보드)을 구축하기 위한 아키텍처 및 연동 규격을 정리한 기술 인수인계(Handoff) 문서입니다.

---

## 1. 전체 시스템 아키텍처 (System Architecture)

가상 오피스 플랫폼은 **백엔드 에이전트 실행 엔진**, **실시간 상태 동기화 미들웨어**, 그리고 **프론트엔드 시각화 맵**의 3-Layer 구조로 동작합니다.

```mermaid
graph TD
    subgraph Backend [1. 에이전트 오케스트레이션 엔진]
        LLM[LLM API - Claude/Gemini] <--> Engine[Agent Loop Engine - LangGraph/CrewAI]
        Engine --> StateMgr[에이전트 상태/토큰 관리자]
    end

    subgraph Middleware [2. 실시간 이벤트 스트리밍]
        StateMgr --> WS[WebSockets Server / SSE]
    end

    subgraph Frontend [3. 반응형 시각화 프론트엔드]
        WS --> UI[React Virtual Office Map]
        UI --> Map[CSS Grid / Canvas 룸 렌더러]
        UI --> Sidebar[에이전트 인스펙터 & 상세 정보]
        UI --> Console[실시간 이벤트 로그 콘솔]
    end
```

---

## 2. 레이어별 핵심 구현 기술

### ① 백엔드: 에이전트 오케스트레이션 (Agentic Orchestration)
- **에이전트 정의**: 가상 오피스 내의 각 캐릭터(기획자, 디자이너, 개발자 등)에게 역할(System Prompt), 도구(Tools), 그리고 고유 능력치를 매핑합니다.
- **워크플로우 제어**: 
  - **LangGraph** 또는 **CrewAI**와 같은 프레임워크를 활용하여 순차(Sequential) 및 분기(Hierarchical)형 에이전트 파이프라인을 설정합니다.
  - 예: `기획 에이전트(작성)` ➔ `크리틱 에이전트(검수 및 반려/통과)` ➔ `개발 에이전트(코드 작성)`
- **상태 기계(State Machine)**: 에이전트의 현재 작업 상태를 실시간으로 저장합니다.
  - `IDLE` (대기): 할당된 작업이 없어 휴식 중인 상태.
  - `WORKING` (집중): LLM 프롬프트 처리를 실행하고 있어 생각이 진행 중인 상태.
  - `COLLABORATING` (협업): 다른 에이전트와 컨텍스트(데이터)를 주고받으며 회의 중인 상태.
  - `ERROR` (막힘): 코드 빌드 에러나 API 제한 등으로 작업이 중단된 상태.
  - `DONE` (완료): 맡은 하위 태스크를 성공적으로 완수한 상태.

### ② 미들웨어: 실시간 통신망 (Pub/Sub)
- **이벤트 스트리밍**: 백엔드 에이전트의 상태 기계가 변동되거나 에이전트 간 주고받는 메시지(로그)가 생성될 때마다 이벤트를 클라이언트에 실시간으로 푸시합니다.
- **기술 스택**:
  - **WebSockets (Socket.io)**: 양방향 실시간 제어(예: 사용자가 에이전트를 강제로 다른 방으로 드래그하거나 1:1 면담을 요청하는 경우)가 필요할 때 사용합니다.
  - **SSE (Server-Sent Events)**: 서버에서 클라이언트로 로그 및 상태 변화만 실시간 스트리밍할 때 가볍게 사용하기 적합합니다.
- **전송 데이터 포맷 예시**:
  ```json
  {
    "event": "agent_state_change",
    "agent_id": "ux_designer_01",
    "name": "임재원",
    "prev_state": "IDLE",
    "new_state": "WORKING",
    "location": "DesignStudio",
    "current_task": "바이브 모바일 잔액 차감 화면 모크업 디자인",
    "tokens": {
      "input": 12050,
      "output": 450,
      "cost_usd": 0.038
    },
    "timestamp": "2026-05-28T11:40:00Z"
  }
  ```

### ③ 프론트엔드: 시각화 맵 & 대시보드 (React/CSS)
- **오피스 도면 렌더링**: CSS Grid 또는 SVG 레이아웃을 기반으로 '기획실', '개발팀', 'PM룸', 'CS 라운지' 등의 가상 영역(Box)을 2D 평면도로 스타일링합니다.
- **아바타 인터랙션**:
  - 각 부서 영역 내에 위치한 에이전트 아바타의 위치를 절대 좌표(`absolute`) 또는 Flex 순서에 맞춰 유연하게 렌더링합니다.
  - 에이전트의 상태값에 따라 캐릭터 위에 펄스(Pulse) 애니메이션(작업 중), 오류 아이콘(막힘), 또는 체크 배지(완료)를 겹쳐 렌더링합니다.
- **인스펙션 패널 & 비용 시뮬레이터**:
  - 특정 에이전트 아바타 클릭 시 해당 캐릭터의 상세 속성(경력, 에너지 게이지, 감정 상태)을 보여주는 사이드바를 활성화합니다.
  - 팀 전체 현황 보드 및 실시간 누적 토큰 계측기(Token counter)를 부드러운 숫자 변경 효과와 함께 표시합니다.
- **이벤트 터미널**: 타임라인 형태로 흐르는 실시간 작업 로그창을 하단에 배치하여 개발 및 협업 프로세스의 투명성을 높입니다.

---

## 3. 전체 데이터 시퀀스 (Data Sequence Flow)

```mermaid
sequenceDiagram
    autonumber
    actor User as 사용자 (원장/관리자)
    participant Client as React 대시보드
    participant Server as 백엔드 서버 (NestJS/FastAPI)
    participant Manager as 에이전트 오케스트레이터 (LangGraph)
    participant Agent as AI 에이전트 (Gemini/Claude)

    User->>Client: 특정 에이전트 클릭 후 "1:1 면담/태스크 지시"
    Client->>Server: WebSocket 이벤트 발송 (지시 명령 및 파라미터)
    Server->>Manager: 에이전트 태스크 할당
    Manager->>Server: 에이전트 상태 갱신 발송 ("IDLE" -> "WORKING")
    Server-->>Client: 실시간 브로드캐스트 ("임재원 디자이너 작업 시작")
    Note over Client: 임재원 아바타 주변에<br/>보라색 Pulse 애니메이션 가동

    Manager->>Agent: LLM 프롬프트 실행 및 컨텍스트 전달
    Agent-->>Manager: 결과 생성 및 응답 (토큰 사용량 포함)
    Manager->>Server: 에이전트 상태 완료 및 사용량 갱신 ("WORKING" -> "DONE")
    Server-->>Client: 실시간 브로드캐스트 ("작업 완료 정보, 토큰 사용 및 누적 비용 $0.038")
    Note over Client: 누적 토큰 계측기 부드럽게 상승,<br/>하단 이벤트 로그에 "태스크 완료" 기록 추가
```

---

## 4. 실제 프로덕션 구현 시 핵심 고려사항

1. **에이전트 인원수 확장에 따른 스크롤 및 배치 최적화**:
   - 인원이 많아질 경우 화면 크기에 따라 Flex Wrap 및 영역 분할 알고리즘을 도입하여 아바타가 서로 겹치거나 화면 밖으로 이탈하지 않도록 CSS 배치 규칙을 정교화해야 합니다.
2. **비용 효율적인 토큰 트래킹**:
   - 실시간 LLM API 호출 비용을 실시간으로 추적 및 경고해주는 한도 제어 장치가 필수적입니다.
3. **사용자 경험(UX) 마이크로 인터랙션**:
   - 단순히 정적인 텍스트 로깅이 아니라, 에이전트가 움직이거나 상태가 변할 때 부드러운 Transition 효과와 미세 감쇠 효과를 주어 마치 살아 움직이는 사무실의 분위기를 자아내도록 구성합니다.
