---
title: CLI 레퍼런스
description: agentmux, purplemux, pmux 바이너리의 모든 서브커맨드, 패널 타입 및 플래그.
eyebrow: 레퍼런스
permalink: /ko/docs/cli-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

**`agentmux`**는 `agentmux`, `purplemux`, `pmux` 세 가지 동일한 바이너리 이름으로 제공되며(모두 `bin/purplemux.js`로 연결됨), 서버를 시작하고 로컬 HTTP API를 통해 탭/브라우저를 스크립트로 제어하는 데 모두 사용됩니다.

## 한 바이너리, 두 역할

| 형태 | 역할 |
|---|---|
| `agentmux` / `agentmux start` | `:8022`에서 서버 시작 |
| `agentmux <subcommand>` | 실행 중인 서버의 CLI HTTP API와 통신 |
| `purplemux ...` / `pmux ...` | `agentmux ...`의 하위 호환 별칭 |

## 서버 시작

```bash
agentmux              # 기본 127.0.0.1:8022
agentmux start        # 명시적 시작
PORT=9000 agentmux    # 커스텀 포트
HOST=all agentmux     # 모든 인터페이스 바인드 (0.0.0.0)
```

모든 환경변수는 [포트 & 환경변수](/agentmux/ko/docs/ports-env-vars/)를 참고하세요.

## 서브커맨드

서브커맨드는 `~/.purplemux/port`와 `~/.purplemux/cli-token`을 자동으로 읽습니다:

| 명령 | 목적 |
|---|---|
| `agentmux workspaces` | 워크스페이스 목록 조회 |
| `agentmux tab list [-w WS]` | 탭 목록 조회 (선택적으로 워크스페이스 범위 지정) |
| `agentmux tab create -w WS [-n NAME] [-t TYPE]` | 새 탭 생성 |
| `agentmux tab send -w WS TAB_ID CONTENT...` | 탭에 입력 전송 |
| `agentmux tab status -w WS TAB_ID` | 탭 상태 조회 |
| `agentmux tab result -w WS TAB_ID` | 탭 창의 현재 내용 캡처 |
| `agentmux tab close -w WS TAB_ID` | 탭 닫기 |
| `agentmux tab browser ...` | `web-browser` 탭 제어 (macOS Electron 전용) |
| `agentmux api-guide` | 전체 `/api/cli/*` HTTP API 레퍼런스 출력 |
| `agentmux help` | 사용법 표시 |

### `tab create` 패널 타입 (`-t` / `--type`)

| 값 | 패널 |
|---|---|
| `terminal` | 일반 쉘 (`-t` 생략 시 기본값) |
| `claude-code` | Claude Code 세션 |
| `codex-cli` | OpenAI Codex CLI 세션 |
| `agy-cli` | Gemini (`agy`) CLI 세션 |
| `agent-sessions` | 통합 최근 세션 피커 |
| `web-browser` | 임베디드 브라우저 (macOS Electron 전용) |
| `diff` | Git diff & 동기화 패널 |

### `tab browser` 서브커맨드

macOS Electron 앱 내부의 `web-browser` 타입 탭에서 사용할 수 있습니다:

| 서브커맨드 | 반환 내용 |
|---|---|
| `agentmux tab browser url -w WS TAB_ID` | 현재 URL + 페이지 제목 |
| `agentmux tab browser screenshot -w WS TAB_ID [-o FILE] [--full]` | PNG 스크린샷 (`--full`은 전체 페이지 캡처) |
| `agentmux tab browser console -w WS TAB_ID [--since MS] [--level LEVEL]` | 최근 콘솔 항목 |
| `agentmux tab browser network -w WS TAB_ID [--since MS] [--method M] [--url SUBSTR] [--status CODE] [--request ID]` | 최근 네트워크 요청 / 본문 |
| `agentmux tab browser eval -w WS TAB_ID EXPR` | 페이지에서 JS 표현식 평가 |

## 예시

```bash
agentmux workspaces
agentmux tab create -w ws-MMKl07 -t claude-code -n "refactor auth"
agentmux tab create -w ws-MMKl07 -t codex-cli -n "fix tests"
agentmux tab create -w ws-MMKl07 -t agy-cli -n "gemini review"
agentmux tab send -w ws-MMKl07 tb-abc "Run the unit test suite"
```

## 인증 (`x-pmux-token`)

모든 CLI 요청은 `timingSafeEqual`로 검증되는 `x-pmux-token: $(cat ~/.purplemux/cli-token)`을 전송합니다. `~`에 접근할 수 없는 스크립트에서 호출하는 경우 `PMUX_PORT`와 `PMUX_TOKEN`으로 재정의할 수 있습니다.

{% call callout('warning') %}
CLI 토큰은 실행 중인 서버에 대한 전체 제어 권한을 부여합니다. 절대 커밋하거나 공유하지 마세요. 토큰을 교체하려면 `~/.purplemux/cli-token`을 삭제하고 서버를 재시작하세요.
{% endcall %}

## 다음으로

- **[포트 & 환경변수](/agentmux/ko/docs/ports-env-vars/)** — `PMUX_PORT`, `PMUX_TOKEN`, `LOG_LEVEL`, `HOST`.
- **[tmux & 고아 세션 관리](/agentmux/ko/docs/orphan-tmux-sessions/)** — `tmux -L purple` 직접 점검.
- **[아키텍처](/agentmux/ko/docs/architecture/)** — CLI 호출이 `tmux` 및 `node-pty`에 도달하는 방식.
