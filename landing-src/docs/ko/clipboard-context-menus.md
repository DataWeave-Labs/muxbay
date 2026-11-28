---
title: 복사, 붙여넣기 & 컨텍스트 메뉴
description: HTTPS, 일반 HTTP LAN/Tailscale 환경에서의 클립보드 복사·붙여넣기 동작 방식, OSC 52, 터미널 및 탭 우클릭 메뉴, 채팅 복사 버튼 안내.
eyebrow: 워크스페이스 & 터미널
permalink: /ko/docs/clipboard-context-menus/index.html
---
{% from "docs/callouts.njk" import callout %}

브라우저 기반 터미널에서 복사하거나 붙여넣을 때 일반 HTTP 환경(예: LAN IP 또는 암호화되지 않은 Tailscale 주소)에서는 예상치 못한 방식으로 동작이 막히곤 합니다. **agentmux**는 클립보드 I/O, 터미널 선택, 우클릭 메뉴를 감싸 데스크탑과 모바일 모두에서 터미널 포커스를 빼앗지 않고 안정적으로 복사/붙여넣기를 수행합니다.

## 키보드 단축키

| 동작 | macOS | Linux / Windows | 비고 |
|---|---|---|---|
| 터미널 선택 영역 복사 | <kbd>⌘C</kbd> | <kbd>Ctrl+Shift+C</kbd> | 활성 선택 영역을 복사; 선택된 텍스트가 없을 때만 `SIGINT` 전송 |
| 터미널에 붙여넣기 | <kbd>⌘V</kbd> | <kbd>Ctrl+Shift+V</kbd> | HTTPS에서는 클립보드를 직접 읽고, HTTP에서 차단된 경우 붙여넣기 대화상자 열기 |
| 터미널 버퍼 비우기 | <kbd>⌘K</kbd> | <kbd>Ctrl+K</kbd> | 보이는 뷰포트만 비우고 쉘은 계속 실행 |
| 붙여넣기 대화상자에서 전송 | <kbd>⌘Enter</kbd> | <kbd>Ctrl+Enter</kbd> | 쉘에서 Enter를 누르지 않고 텍스트만 삽입 |

## HTTPS vs. 일반 HTTP (LAN / Tailscale)

브라우저는 `navigator.clipboard.readText()`와 비동기 `writeText()`를 보안 컨텍스트(`https://` 또는 `http://localhost`)로 제한합니다.

- **복사 (`src/lib/clipboard.ts`)**: 보안 출처(secure origin)에서는 `navigator.clipboard.writeText()`를 사용합니다. 일반 HTTP 출처(예: `http://192.168.x.x:8022`)에서는 일시적 사용자 활성화(transient user activation)를 유지하기 위해 **`await` 호출 전에** 숨겨진 `<textarea>` + `document.execCommand('copy')`로 동기 폴백하고, 직후 터미널에 포커스를 복원합니다.
- **붙여넣기**: `navigator.clipboard.readText()`를 사용할 수 없거나 거부된 경우 **붙여넣기**를 클릭(또는 <kbd>Ctrl+Shift+V</kbd> 입력)하면 **붙여넣기 대화상자(Paste Dialog)**가 자동으로 열립니다.

{% call callout('tip', 'Tailscale에서 가장 좋은 사용 경험') %}
[Tailscale Serve](/agentmux/ko/docs/tailscale/)를 사용하면 자동 HTTPS(`https://<machine>.<tailnet>.ts.net`)가 제공되어 네이티브 비동기 클립보드 읽기/쓰기와 웹 푸시 알림이 모두 활성화됩니다.
{% endcall %}

## 붙여넣기 대화상자 (Paste vs. Paste & Send)

직접 클립보드 읽기가 허용되지 않거나 데스크탑/모바일에서 툴바의 **붙여넣기** 버튼을 클릭하면 **agentmux**가 붙여넣기 대화상자(`TerminalPasteDialog`)를 엽니다:

- **붙여넣기(Paste)** (<kbd>⌘Enter</kbd> / <kbd>Ctrl+Enter</kbd>) — Enter를 제출하지 않고 브래킷 붙여넣기(`pasteTerminalText`)를 통해 쉘에 텍스트를 깔끔하게 전달합니다. 여러 줄 명령어나 실행 전 검토가 필요할 때 안전합니다.
- **붙여넣기 후 전송(Paste & Send)** — 텍스트를 삽입하고 줄바꿈/캐리지 리턴을 추가하여 명령이나 프롬프트를 즉시 실행합니다.

터치 기기에서는 모바일 사용자가 여러 줄 스니펫을 안정적으로 붙여넣을 수 있도록 터미널 툴바에 간결한 **붙여넣기** 버튼이 표시됩니다.

## OSC 52 폴백

tmux 내부의 원격 도구(예: OSC 52가 설정된 `vim`, `neovim`, `less`)는 텍스트를 yank할 때 터미널 이스케이프 시퀀스를 출력합니다. agentmux는 터미널 창마다 최신 OSC 52 페이로드를 캡처합니다:

- 브라우저가 백그라운드 클립보드 쓰기를 차단한 경우 토스트 알림에서 클릭 한 번으로 복사할 수 있습니다.
- 터미널 우클릭 메뉴에서 현재 강조 표시된 xterm.js 선택 영역이 없으면 **복사**가 **마지막 선택 복사**로 바뀌어 가장 최근 OSC 52 페이로드를 복사합니다.

## 터미널 우클릭 컨텍스트 메뉴

터미널 내부 어디든 우클릭하면 커스텀 터미널 컨텍스트 메뉴가 열립니다(tmux 마우스 모드를 트리거하거나 xterm.js 선택 영역을 지우지 않습니다):

| 항목 | 단축키 | 동작 |
|---|---|---|
| **복사** / **마지막 선택 복사** | <kbd>⌘C</kbd> / <kbd>Ctrl+Shift+C</kbd> | 선택한 터미널 텍스트를 복사하거나 최신 OSC 52 버퍼로 폴백 |
| **붙여넣기** | <kbd>⌘V</kbd> / <kbd>Ctrl+Shift+V</kbd> | 클립보드에서 붙여넣거나 붙여넣기 대화상자 열기 |
| **모두 선택** | — | 전체 xterm.js 스크롤백 버퍼 선택 |
| **출력 복사…** | — | 큰 출력을 깔끔하게 확인하고 복사할 수 있는 스크롤 가능한 전체 터미널 캡처 드로어 열기 |
| **지우기** | <kbd>⌘K</kbd> / <kbd>Ctrl+K</kbd> | 보이는 뷰포트 비우기 |

{% call callout('note', '브라우저 기본 컨텍스트 메뉴가 필요하신가요?') %}
터미널 안에서 <kbd>Shift</kbd>를 누른 채 우클릭(<kbd>Shift+Right-Click</kbd>)하면 커스텀 메뉴를 건너뛰고 브라우저의 기본 컨텍스트 메뉴(검사, 번역, 맞춤법 검사 등)를 열 수 있습니다.
{% endcall %}

## 탭 우클릭 컨텍스트 메뉴

창의 탭 바에서 탭을 우클릭하면 해당 탭에 맞는 작업 메뉴가 열립니다:

- **이름 바꾸기** — 탭 라벨을 인라인으로 수정합니다.
- **터미널 출력 복사…** — 스크롤 가능한 출력 캡처 드로어를 엽니다(터미널/에이전트 탭 전용).
- **워크트리 경로 복사** — `~/.purplemux/worktrees/` 아래에 격리된 Git 워크트리 탭의 전체 경로를 복사합니다.
- **워크스페이스로 이동** — 다른 모든 워크스페이스를 나열하는 하위 메뉴; 실행 중인 프로세스를 종료하지 않고 라이브 탭을 이동하며 tmux 세션 이름을 그 자리에서 변경합니다.
- **닫기** / **다른 탭 닫기** — 탭을 닫거나(워크트리 탭의 경우 변경 사항 확인 표시) 같은 창 안의 다른 탭들을 닫습니다.

## 채팅 / 타임라인 복사 버튼

**채팅 / 타임라인** 모드에서는 렌더링된 모든 코드 블록과 어시스턴트 메시지에 접근성 높은 원클릭 **복사** 버튼이 제공되며, 동일한 HTTPS/HTTP 클립보드 헬퍼를 사용해 LAN이나 Tailscale 환경에서도 흐름을 끊지 않고 스니펫을 복사할 수 있습니다.

## 다음으로

- **[탭, 창 & 드래그 앤 드롭](/agentmux/ko/docs/tabs-panes/)** — 탭 순서 변경 및 워크스페이스 간 라이브 탭 드래그.
- **[Git 워크트리 & 실행 대화상자](/agentmux/ko/docs/worktrees-launch/)** — 워크트리 경로 복사 및 초기 프롬프트와 함께 실행.
- **[Tailscale 접속](/agentmux/ko/docs/tailscale/)** — 원활한 네이티브 클립보드 접근을 위한 자동 HTTPS 활성화.
