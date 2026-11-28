---
title: tmux & 고아 세션 관리
description: agentmux가 tmux -L purple에서 모든 세션을 격리하는 방식, 연결되지 않은 고아 세션을 감지하고 안전하게 연결하거나 정리하는 방법.
eyebrow: 워크스페이스 & 터미널
permalink: /ko/docs/orphan-tmux-sessions/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux**의 모든 터미널과 에이전트 탭은 격리된 tmux 서버 내부에서 실행되므로 브라우저 새로고침, 네트워크 끊김, 기기 전환 후에도 세션이 유지됩니다. 때때로 서버 크래시, 수동 tmux 명령, 워크스페이스 변경 등으로 인해 어떤 탭도 가리키지 않는 tmux 세션이 디스크에서 계속 실행될 수 있습니다. **agentmux**는 이러한 **고아 세션(orphan sessions)**을 찾아내 안전하게 복구하거나 정리할 수 있게 해줍니다.

## 격리된 `purple` 소켓

agentmux는 사용자의 개인 `~/.tmux.conf`나 기본 tmux 서버를 절대 건드리지 않습니다:

- **전용 소켓**: `tmux -L purple`
- **커스텀 설정**: `src/config/tmux.conf` (prefix 키 비활성화, 상태 표시줄 숨김, 마우스 활성화)
- **탭 세션**: `pt-{wsId}-{paneId}-{tabId}` 형식으로 이름이 지정되며 `~/.purplemux/workspaces/{wsId}/layout.json`에서 추적됨
- **공유 GPTWork Codex 세션**: `pt-gptwork-*` 형식으로 이름이 지정되며 GPTWork 매니페스트에서 검색됨(외부 GPTWork가 소유하므로 공유 탭을 닫아도 GPTWork 세션은 종료되지 않음)

## 고아 tmux 세션이란?

**고아 세션(orphan)**은 `purple` tmux 소켓(`listDetailedSessions()`)에서 실행 중이지만 어떤 워크스페이스 레이아웃의 활성 탭에도 **연결되어 있지 않으며**, 외부 GPTWork 세션도 아닌 라이브 세션을 말합니다.

주요 발생 원인:

- 탭 정리가 완료되기 전에 서버가 비정상 종료되거나 강제 재시작된 경우
- `tmux -L purple new-session`으로 세션을 수동 생성한 경우
- 쉘이 실행 중인 상태에서 `layout.json` 파일을 삭제하거나 편집한 경우

## UI에서 고아 세션 감지 및 관리

사이드바를 **SESSIONS** 탭으로 전환합니다(사이드바 상단의 **Sessions**를 클릭하거나 <kbd>⌘⇧B</kbd> / <kbd>Ctrl+Shift+B</kbd> 입력):

- 고아 세션이 존재하면 **SESSIONS** 탭에 정확한 개수를 나타내는 **주황색(amber) 배지**가 표시됩니다.
- Sessions 패널 내부의 **Orphan tmux** 섹션에는 연결되지 않은 각 세션의 세션 이름, 작업 디렉토리, 프로세스 정보가 나열됩니다.

여기에서 세 가지 작업을 수행할 수 있습니다:

| 작업 | 설명 |
|---|---|
| **연결(Attach)** | 고아 tmux 세션을 현재 활성(또는 선택한) 워크스페이스의 새 탭으로 바인딩하고 바로 이동합니다 — 작업 손실이 전혀 없습니다 |
| **종료(Kill)** | 해당 단일 고아 tmux 세션을 즉시 종료합니다 |
| **모두 정리(Clean all)** | 확인 대화상자를 열고 연결되지 않은 모든 고아 세션을 일괄 종료합니다 |

{% call callout('tip', '손실된 작업부터 먼저 복구하세요') %}
**모두 정리(Clean all)**를 클릭하기 전에 나열된 고아 세션의 작업 디렉토리와 제목을 확인하세요. 오래 실행되는 빌드나 에이전트 프로세스가 아직 살아 있다면 **연결(Attach)**을 클릭해 워크스페이스 탭으로 바로 되살릴 수 있습니다.
{% endcall %}

## `409 Conflict` 안전 보호 장치

백엔드(`/api/system/tmux-sessions`)는 세션을 종료하기 전에 모든 워크스페이스 레이아웃과 대조 검증합니다. 해당 세션이 실제로 활성 탭에 연결되어 있다면 `DELETE` 요청은 **`409 Conflict`**를 반환하고 종료를 거부하여 활성 작업이 실수로 손실되는 것을 방지합니다.

## HTTP API & CLI 점검

쉘에서 `purple` 소켓을 직접 조회할 수도 있습니다:

```bash
# 격리된 agentmux 소켓의 모든 세션 목록 확인
tmux -L purple list-sessions
```

또는 서버 API를 통해 확인합니다:

- `GET /api/system/tmux-sessions` — `attachedCount`와 `orphans` 목록을 반환합니다.
- `POST /api/system/tmux-sessions` — 지정한 고아 세션을 워크스페이스 탭에 연결합니다.
- `DELETE /api/system/tmux-sessions` — 단일 고아 세션을 종료하거나 연결되지 않은 모든 고아 세션을 정리합니다(`409` 활성 탭 보호 장치 적용).

## 다음으로

- **[레이아웃 저장 & 복원](/agentmux/ko/docs/save-restore/)** — 브라우저 종료 및 서버 재시작 후에도 활성 탭이 유지되는 원리.
- **[워크스페이스와 그룹](/agentmux/ko/docs/workspaces-groups/)** — `tmux rename-session`을 통해 워크스페이스 간 라이브 탭 이동.
- **[아키텍처](/agentmux/ko/docs/architecture/)** — `node-pty`, WebSocket, `tmux -L purple`의 연동 구조.
