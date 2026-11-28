---
title: 터미널 & 채팅 모드 (타임라인)
description: 모든 AI 에이전트 세션에서 채팅/타임라인 모드, raw 터미널 모드, 나란히 분할 뷰, Git Diff 사이를 자유롭게 전환하세요.
eyebrow: AI 에이전트 & 모드
permalink: /ko/docs/live-session-view/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux**의 모든 AI 에이전트 탭(**Claude Code**, **Codex**, **Gemini (`agy`)**, **Pi**, **Oh My Pi (`omp`)**)은 `tmux -L purple` 내부의 실제 쉘을 기반으로 동작합니다. 작업 방식에 따라 완전히 동일한 라이브 세션을 **채팅 / 타임라인 모드**, **Raw 터미널 모드**, 또는 **나란히 보기(Side-by-side)**로 제어할 수 있습니다.

## 같은 세션을 보는 세 가지 방법

1. **채팅 / 타임라인 모드** — 에이전트의 JSONL 트랜스크립트를 실시간으로 파싱하여 사용자 프롬프트, Markdown 답변, 툴 호출, 서브 에이전트, 작업 목록, 인라인 권한 프롬프트를 구조화된 카드로 표시합니다.
2. **터미널 모드 (`xterm.js`)** — tmux PTY에 직접 연결된 raw 대화형 터미널 뷰입니다. 슬래시 커맨드, TUI 피커(`/resume`), 또는 에이전트 옆에서 쉘 명령을 실행할 때 이상적입니다.
3. **나란히 분할(Side-by-side split)** — **설정 → 에이전트 → 에이전트와 함께 터미널 표시**가 켜져 있으면(기본값) 구조화된 채팅/타임라인과 raw 터미널이 같은 탭 안에 나란히 배치되어 전환 없이 둘 다 활용할 수 있습니다.

뷰를 전환해도 에이전트가 재시작되거나 중단되지 않으며, 아래의 tmux 세션은 계속 살아 있습니다.

## 뷰 모드 단축키

| 뷰 모드 | macOS | Linux / Windows |
|---|---|---|
| **터미널** | <kbd>⌘⇧T</kbd> | <kbd>Ctrl+Shift+T</kbd> |
| **Claude** 타임라인 | <kbd>⌘⇧C</kbd> | <kbd>Ctrl+Shift+C</kbd> |
| **Codex** 타임라인 | <kbd>⌘⇧X</kbd> | <kbd>Ctrl+Shift+X</kbd> |
| **Gemini (`agy`)** 타임라인 | <kbd>⌘⇧G</kbd> | <kbd>Ctrl+Shift+G</kbd> |
| **Git Diff** 패널 | <kbd>⌘⇧F</kbd> | <kbd>Ctrl+Shift+F</kbd> |

## 채팅 / 타임라인이 보여주는 항목

각 행은 활성 에이전트의 JSONL 트랜스크립트 항목에 대응합니다:

| 유형 | 표시 내용 |
|---|---|
| **사용자 메시지** | 말풍선 형태의 입력 프롬프트 |
| **어시스턴트 메시지** | 메시지와 코드 블록마다 원클릭 **복사** 버튼이 포함된 Markdown 렌더링 답변 |
| **툴 호출 / 툴 그룹** | 툴 이름, 인자, 출력(연속된 호출은 깔끔하게 접어서 표시) |
| **작업 / 계획** | 체크박스 진행률이 표시되는 다단계 계획 |
| **서브 에이전트** | 자체 진행 상태와 함께 묶여 표시되는 서브 에이전트 호출 |
| **권한 프롬프트** | CLI 선택지와 일치하는 인라인 승인 프롬프트 |
| **컨텍스트 압축(Compacting)** | 컨텍스트 압축이 실행될 때 표시되는 은은한 인디케이터 |

에이전트가 `busy` 상태인 동안 하단 상태 표시줄에는 경과 시간 스피너, 현재 작업(예: `Reading src/lib/auth.ts`), 실시간 텍스트 스니펫이 표시됩니다.

## 탭에 따라가는 세션 & Pi/omp TUI 추적

- 탭을 전환하면 즉시 해당 탭에 바인딩된 대화가 타임라인에 표시됩니다.
- **Pi**와 **`omp`**에서는 CLI 인자 없이 TUI 내부에서 `/resume`을 실행하더라도 `session_before_switch` hook을 통해 실시간으로 추적되므로 타임라인이 새로 선택한 세션을 자동으로 따라갑니다.

## 스크롤, 앵커 & 키보드 제어

- 맨 아래에 있을 때는 자동 스크롤되고, 기록을 읽기 위해 위로 스크롤하면 그 자리에 고정되며 **맨 아래로 스크롤(Scroll to bottom)** 플로팅 버튼이 나타납니다.
- 어디서든 <kbd>⌘I</kbd> / <kbd>Ctrl+I</kbd>를 누르면 채팅 입력 바에 포커스합니다.
- 에이전트가 busy일 때 <kbd>Esc</kbd>를 누르면 인터럽트(interrupt)를 전송합니다.

## 다음으로

- **[지원 에이전트 & CLI 프로필](/agentmux/ko/docs/agents-cli-profiles/)** — Claude, Codex, Gemini (`agy`), Pi, `omp` 전체 기능 매트릭스.
- **[복사, 붙여넣기 & 컨텍스트 메뉴](/agentmux/ko/docs/clipboard-context-menus/)** — 터미널 우클릭 메뉴, HTTP 클립보드 폴백, 채팅 복사 버튼.
- **[권한 프롬프트](/agentmux/ko/docs/permission-prompts/)** — 데스크탑이나 모바일 웹 푸시에서 툴 호출 승인 또는 거부.
