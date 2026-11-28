---
title: 전체 설정 가이드
description: 설정(⌘, / Ctrl+,)의 모든 탭과 옵션 레퍼런스 — 일반, 모양, 터미널, 에이전트, CLI 프로필, 알림, 에디터, 인증, Tailscale, 퀵 프롬프트, 사이드바 항목, 시스템.
eyebrow: 커스터마이즈
permalink: /ko/docs/settings-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

<kbd>⌘,</kbd> (macOS) 또는 <kbd>Ctrl+,</kbd> (Linux/Windows), 또는 사이드바의 톱니바퀴 버튼을 눌러 언제든 **설정(Settings)**을 열 수 있습니다. 설정은 **12개 탭**으로 구성되며 로컬 `~/.purplemux/config.json`(및 프로필, 프롬프트, 사이드바 링크용 전용 JSON 파일)에 저장됩니다.

## 1. 일반 (General)

- **언어(Language)** — UI와 AI 데일리 리포트를 **11개 언어**로 전환: English, 한국어, 日本語, 中文（简体）, 中文（繁體）, Español, Français, Deutsch, Português (BR), Русский, Türkçe.
- **테마(Theme)** — **라이트(Light)**, **다크(Dark)**, **시스템(System)** (Electron 앱에서는 macOS 네이티브 테마와 동기화).
- **글꼴 크기(Font Size)** — **보통(Normal)**, **크게(Large)**, **아주 크게(X-Large)**.
- **줄 간격(Line Spacing)** — **좁게(Tight)**, **보통(Normal)**, **넓게(Relaxed)**, 또는 **사용자 지정(Custom)** (숫자 line-height 입력).
- **키보드 단축키** — 대화형 단축키 치트시트 및 키 바인딩 편집기로 바로 이동하는 버튼.
- **버전 푸터** — 실행 중인 `agentmux` 버전과 커밋 해시 표시.

## 2. 모양 (Appearance)

- **커스텀 CSS** — 앱 UI 위에 주입되는 실시간 CSS 편집기(**적용** 및 **초기화** 버튼 제공).
- **사용 가능한 CSS 변수** — **Surface**, **Text**, **Interactive**, **Border**, **Palette**, **Semantic** 토큰별로 그룹화된 확장형 레퍼런스(`--background`, `--sidebar`, `--primary`, `--ui-purple`, `--positive`, `--claude-active` 등).

레시피는 [커스텀 CSS](/agentmux/ko/docs/custom-css/)를 참고하세요.

## 3. 터미널 (Terminal)

- **터미널 색상 테마** — `xterm.js`용 독립적인 **다크** 및 **라이트** 테마 그리드(예: Catppuccin, Dracula, Tokyo Night, GitHub Light)를 제공하며 앱 테마 변경 시 자동으로 전환됩니다.
- **모바일 터치 키 바** — 모바일 키보드 위에 화면 보조 바(`Esc`, `Tab`, `Ctrl`, 화살표, `Paste`)를 표시할 조건 선택: **자동(Auto)**(터치 기기 전용), **항상(Always)**, 또는 **안 함(Never)**.

## 4. 에이전트 (Agent)

대시보드에서 실행하는 AI 에이전트 탭의 기본값을 제어합니다:

- **권한 확인 건너뛰기(Skip Permission Checks)** — **Claude** 및 **Gemini (`agy`)**에는 `--dangerously-skip-permissions`를, **Codex**에는 `--yolo`를 전달합니다. 신뢰할 수 있는 저장소에서만 활성화하세요.
- **에이전트와 함께 터미널 표시(Show Terminal with Agent)** — **켜짐**이면 에이전트 탭이 실시간 채팅/타임라인 뷰와 기반 raw 터미널을 **나란히** 분할하여 열고, **꺼짐**이면 채팅/타임라인이 창 전체를 채웁니다(언제든 뷰 전환 가능).
- **Git 도움말 에이전트(Git Help Agent)** — Git Sync 실패 시 **에이전트에게 물어보기(Ask Agent)**를 클릭했을 때 컨텍스트를 전달받을 프로바이더(**Claude**, **Codex**, **Gemini**) 선택.
- **데일리 리포트 에이전트(Daily Report Agent)** — **노트**에서 요약을 생성할 프로바이더(**Claude**, **Codex**, **Gemini**) 선택.

## 5. CLI 프로필 (CLI Profiles)

`~/.purplemux/cli-profiles.json`에 저장되는 재사용 가능한 프리셋을 생성, 수정, 복제, 토글 또는 삭제합니다:

- **기본 프로바이더**(`claude`, `codex`, `agy`, `pi`, `omp`, 또는 `custom`)를 선택하고, 추가 플래그나 전체 커스텀 명령어를 추가하며, 선택적인 **기본 프롬프트**를 설정하고 **기본으로 Git 워크트리 사용**을 활성화할 수 있습니다.
- 활성화된 프로필은 원클릭 **+** 메뉴와 **세션 실행** 대화상자 양쪽에 표시됩니다.

자세한 내용은 [지원 에이전트 & CLI 프로필](/agentmux/ko/docs/agents-cli-profiles/)을 참고하세요.

## 6. 알림 (Notifications)

- **웹 푸시 알림 활성화** — 현재 브라우저/PWA를 구독합니다(HTTPS 또는 `localhost` 필요). 브라우저 권한이 거부되었거나 Push API를 사용할 수 없는 경우 명확한 경고를 표시합니다.
- **구독된 기기** — 플랫폼(`Apple`, `Chrome / Android`, `Firefox`, `Windows`)별로 라벨이 지정된 등록 엔드포인트를 나열하고 **이 기기(This device)**를 표시하며, 오래된 구독을 제거할 수 있습니다.
- **완료 토스트(Completion Toasts)** — 에이전트가 턴을 마쳤을 때 인앱 토스트 팝업 표시 여부를 전환하고, **토스트 지속 시간**(`1–60`초)과 독립적인 **데스크탑** 및 **모바일** 화면 위치를 설정합니다.

## 7. 에디터 (Editor)

워크스페이스와 diff 뷰에 표시되는 **에디터에서 열기(Open in Editor)** 동작을 구성합니다:

- **프리셋**: **끄기(Off)**, **VS Code**, **Cursor**, **code-server**, 또는 **사용자 지정(Custom)**.
- **code-server**: HTTP/HTTPS URL을 입력합니다(`?folder=...` 자동 추가).
- **사용자 지정 템플릿**: `{folder}` 또는 `{folderEncoded}`를 사용하는 임의의 URI 또는 URL 템플릿을 입력하며(예: `myeditor://open?path={folderEncoded}`), 입력란 아래에 실시간 미리보기가 표시됩니다.

## 8. 인증 (Auth)

- **비밀번호 변경** — 대시보드 로그인 비밀번호를 설정하거나 업데이트합니다(`~/.purplemux/config.json`에 `scrypt`로 해시 저장). 8자리 무작위 16진수 비밀번호를 생성하는 주사위 버튼이 포함되어 있습니다.
- 새 비밀번호를 적용하려면 서버/앱을 재시작해야 합니다. 잊어버린 비밀번호를 초기화하려면 `~/.purplemux/config.json`을 삭제하고 재시작하여 온보딩을 다시 실행하세요.

## 9. Tailscale

- Tailscale 설치/연결 상태를 확인하고 Tailscale Serve(`tailscale serve --bg 8022`)를 통한 원격 HTTPS 접속을 관리합니다. [Tailscale 접속](/agentmux/ko/docs/tailscale/)을 참고하세요.

## 10. 퀵 프롬프트 (Quick Prompts)

- 채팅/타임라인 입력 바 위에 표시되는 원클릭 프롬프트 칩(`~/.purplemux/quick-prompts.json`)을 관리합니다: 그립을 드래그해 순서 변경, 기본 프롬프트(**Commit**, **Simplify**) 토글, 커스텀 여러 줄 프롬프트 추가/수정/삭제, 또는 기본값 복원.

## 11. 사이드바 항목 (Sidebar Items)

- 사이드바 하단의 바로가기 아이콘(`~/.purplemux/sidebar-items.json`)을 커스터마이즈합니다: 드래그로 순서 변경, 기본 링크 토글, 또는 검색 가능한 `lucide-react` 아이콘 피커로 커스텀 URL 추가.

## 12. 시스템 (System)

- **네트워크 액세스(Network Access)** — 바인드 인터페이스 정책: **로컬호스트 전용** (`127.0.0.1`), **Tailscale**, 또는 **모든 인터페이스** (`0.0.0.0`). `HOST` 환경 변수로 재정의된 경우 잠기며, localhost 외의 값으로 변경하면 재시작 안내가 표시됩니다.
- **로그인 시 서버 시작** *(macOS Electron 앱 전용)* — `com.purplemux.server` LaunchAgent를 설치하고 관리합니다.
- **시스템 리소스 표시** *(Electron 앱 전용)* — 인터페이스에 실시간 CPU/RAM 표시기를 토글합니다.
- **첨부된 이미지(Attached Images)** — **지금 정리(Clean now)**를 누르면 `~/.purplemux/uploads/` 아래의 모든 임시 업로드 이미지를 즉시 삭제합니다(24시간이 지난 파일은 시작 시에도 자동 정리됨).
- **tmux 서버 초기화(Reset tmux Server)** — `/reset`을 통해 격리된 `purple` tmux 상태를 재시작하는 파괴적 초기화(`Reset`)입니다.

## 다음으로

- **[사이드바 & 에이전트 옵션](/agentmux/ko/docs/sidebar-options/)** — 퀵 프롬프트, 사이드바 링크, 에이전트 토글 심화 안내.
- **[데이터 디렉토리](/agentmux/ko/docs/data-directory/)** — 모든 설정 탭 뒤에 있는 정확한 JSON 파일 구조.
- **[보안 & 인증](/agentmux/ko/docs/security-auth/)** — 비밀번호 해싱, `x-pmux-token`, 안전한 네트워크 바인딩.
