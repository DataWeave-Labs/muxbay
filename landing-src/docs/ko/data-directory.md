---
title: 데이터 디렉토리
description: ~/.purplemux/ 전체 구조 — 설정, 워크스페이스, CLI 프로필, 격리된 Git 워크트리, 에이전트 hook, 업로드, stats v4 캐시.
eyebrow: 레퍼런스
permalink: /ko/docs/data-directory/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux**가 보관하는 모든 영구 상태 — 설정, 레이아웃, CLI 프로필, 격리된 Git 워크트리, 세션 히스토리, 캐시 — 는 **`~/.purplemux/`** 아래에 저장됩니다. 디렉토리 이름은 기존 `purplemux`에서 그대로 유지되어 별도 마이그레이션 없이 매끄럽게 업그레이드됩니다.

## 한눈에 보는 구조

```text
~/.purplemux/
├── config.json              # 앱 설정 (인증, 테마, 언어, 에이전트 옵션, 커스텀 CSS)
├── workspaces.json          # 워크스페이스 목록 + 사이드바 상태
├── workspaces/
│   └── {wsId}/
│       ├── layout.json           # 재귀적 창/탭 트리 (worktree, profileId, agentState)
│       ├── message-history.json  # 워크스페이스별 입력 히스토리
│       └── claude-prompt.md      # --append-system-prompt-file 내용
├── cli-profiles.json        # 커스텀 CLI 프로필 (설정 → CLI 프로필)
├── worktrees/               # 탭별 관리형 격리 Git 워크트리
│   └── {repo}-{hash}/
│       └── {slug}-{id}/
├── hooks.json               # Claude Code hook + statusline 설정 (자동 생성)
├── status-hook.sh           # 에이전트 상태 hook → POST /api/status/hook (자동 생성, 0755)
├── statusline.sh            # Claude statusline → POST /api/status/statusline (자동 생성, 0755)
├── agy-hook.sh              # Gemini (agy) 상태 hook 스크립트 (자동 생성, 0755)
├── rate-limits.json         # 최신 statusline JSON
├── session-history.json     # 완료된 에이전트 세션 로그 (워크스페이스 통합)
├── quick-prompts.json       # 커스텀 퀵 프롬프트 + 비활성화된 기본 항목
├── sidebar-items.json       # 커스텀 사이드바 항목 + 비활성화된 기본 항목
├── vapid-keys.json          # 웹 푸시 VAPID 키 쌍 (자동 생성)
├── push-subscriptions.json  # 웹 푸시 엔드포인트 구독 정보
├── cli-token                # CLI 인증 토큰 (자동 생성)
├── port                     # 현재 서버 포트
├── pmux.lock                # 단일 인스턴스 잠금 {pid, port, startedAt}
├── logs/                    # pino-roll 로그 파일
├── uploads/                 # 채팅 입력 바로 첨부한 이미지 및 파일
└── stats/                   # 멀티 프로바이더 /stats v4 캐시 및 AI 데일리 리포트
```

비밀 정보가 포함된 파일(config, 토큰, 레이아웃, VAPID 키, 잠금 파일)은 `0600` 권한으로 원자적(`tmpFile → rename`)으로 기록됩니다.

## 주요 파일 및 디렉토리

| 경로 | 저장 내용 | 삭제 가능 여부 |
|---|---|---|
| `config.json` | scrypt 해시된 비밀번호, HMAC 시크릿, 테마, 언어, 글꼴 크기, 줄 간격, 단축키 재정의, 에이전트 플래그/프로바이더, 에디터 URL, 네트워크 액세스, 커스텀 CSS | 가능 — 온보딩이 다시 실행됨 |
| `workspaces.json` | 워크스페이스 인덱스, 사이드바 너비 / 접힘 상태, 활성 워크스페이스 ID | 가능 — 워크스페이스와 탭 초기화 |
| `cli-profiles.json` | 커스텀 CLI 프로필 (`id`, `name`, `baseProvider`, `command`, `defaultPrompt`, `defaultWorktree`, `enabled`) | 가능 — 커스텀 프로필 초기화 |
| `worktrees/` | 세션 실행 대화상자에서 생성된 관리형 격리 Git 워크트리 | `git worktree remove` 또는 워크트리 닫기 대화상자를 통해서만 삭제 권장 |
| `hooks.json`, `status-hook.sh`, `statusline.sh`, `agy-hook.sh` | 자동 생성된 에이전트 hook 스크립트 및 Claude 설정 | 가능 — 다음 시작 시 재생성 |
| `rate-limits.json` | 최신 Claude statusline JSON (`ts`, `model`, `five_hour`, `seven_day`, `context`, `cost`) | 가능 — Claude 실행 시 다시 채워짐 |
| `session-history.json` | 워크스페이스 전반의 최근 완료된 에이전트 세션 200개 | 가능 — 히스토리 비우기 |
| `quick-prompts.json`, `sidebar-items.json` | `{ custom: […], disabledBuiltinIds: […], order: […] }` 오버레이 | 가능 — 기본값 복원 |
| `vapid-keys.json` / `push-subscriptions.json` | 웹 푸시 VAPID 키 및 브라우저 엔드포인트 | 푸시를 초기화하려면 두 파일을 함께 삭제 |
| `cli-token` / `port` / `pmux.lock` | 32바이트 CLI 토큰 (`x-pmux-token`), 활성 포트, 단일 인스턴스 잠금 | `cli-token`/`port`는 재생성; `pmux.lock`은 실행 중인 프로세스가 없을 때만 삭제 |

{% call callout('warning', '잠금 파일 주의사항') %}
실행 중인 프로세스가 없는데도 agentmux가 "already running" 오류로 시작되지 않으면 오래된 `~/.purplemux/pmux.lock`을 삭제하고 다시 시도하세요.
{% endcall %}

## `stats/` (`CACHE_VERSION = 4`)

Claude (`~/.claude/projects/`), Codex (`~/.codex/sessions/`), Gemini (`agy`) 트랜스크립트에서 빌드되는 순수 로컬 캐시입니다:

- `stats/cache.json` — 로컬 시간대 기준 중복 제거된 v4 일별 집계(`usageId` 중복 제거).
- `stats/uptime-cache.json` — 활성 시간(분) 집계.
- `stats/daily-reports/{YYYY-MM-DD}.json` — **노트**에서 생성된 AI 일일 브리핑.

전체 재계산을 강제하려면 `stats/`를 언제든 삭제하면 됩니다.

## `uploads/` & `logs/`

- **`uploads/{wsId}/{tabId}/`** — 첨부된 이미지/파일(`image/png`, `jpeg`, `gif`, `webp`, 최대 10 MB, 모드 `0600`). 24시간이 지난 파일은 시작 시 자동 정리되며, **설정 → 시스템 → 첨부된 이미지 → 지금 정리**로 언제든 삭제할 수 있습니다.
- **`logs/`** — 일별 `pino-roll` 로그(7개 파일 보관). `LOG_LEVEL` / `LOG_LEVELS` 설정은 [포트 & 환경변수](/agentmux/ko/docs/ports-env-vars/)를 참고하세요.

## 백업 & 초기화

```bash
# 실행 중인 PID 잠금 파일을 제외한 전체 백업
tar czf agentmux-backup.tgz --exclude pmux.lock -C ~ .purplemux
```

## 다음으로

- **[포트 & 환경변수](/agentmux/ko/docs/ports-env-vars/)** — 포트, 바인딩, 로그를 제어하는 환경변수.
- **[Git 워크트리 & 실행 대화상자](/agentmux/ko/docs/worktrees-launch/)** — `worktrees/`가 안전하게 관리되는 방식.
- **[전체 설정 가이드](/agentmux/ko/docs/settings-reference/)** — `config.json`에 저장되는 모든 UI 옵션.
