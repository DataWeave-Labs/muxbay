---
title: 지원 에이전트 & CLI 프로필
description: Claude Code, Codex, Gemini (agy), Pi, Oh My Pi (omp) 및 커스텀 CLI 프로필을 실시간 타임라인, 할당량, 재사용 가능한 프리셋과 함께 나란히 실행하세요.
eyebrow: AI 에이전트 & 모드
permalink: /ko/docs/agents-cli-profiles/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux**는 멀티 에이전트 엔지니어링 조종석입니다. **Claude Code**, **OpenAI Codex**, **Google Gemini (`agy`)**, **Pi**, **Oh My Pi (`omp`)** 및 나만의 커스텀 CLI 도구를 같은 워크스페이스에서 나란히 실행하고, 원클릭 실행을 위한 재사용 가능한 **CLI 프로필**을 저장할 수 있습니다.

## 지원 에이전트 매트릭스

| 에이전트 | 실시간 타임라인 | 5시간 / 7일 할당량 | 세션 재개 | Git 워크트리 | 초기 프롬프트 | 권한 확인 건너뛰기 플래그 |
|---|---|---|---|---|---|---|
| **Claude Code** | ✅ `~/.claude/projects/` | ✅ Statusline (`statusline.sh`) | ✅ 원클릭 & 자동 재개 | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Codex** | ✅ `~/.codex/sessions/` | ✅ 내장 지원 | ✅ 목록 & 공유 GPTWork | ✅ | ✅ | `--yolo` |
| **Gemini (`agy`)** | ✅ 트랜스크립트 JSONL | ✅ `antigravity-quota-gauge` | ✅ 목록 & <kbd>⌘⇧G</kbd> | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Pi / `omp`** | ✅ `~/.pi/`, `~/.omp/` | ✅ | ✅ `--resume` & TUI hook | ✅ | ✅ | — |
| **커스텀 프로필** | 터미널 (또는 기본 UI) | `baseProvider` 경유 | 명령어 경유 | ✅ 기본값 선택 가능 | ✅ `defaultPrompt` | 커스텀 명령어 / 플래그 |

## 프로바이더별 주요 기능

### Claude Code
- `~/.claude/projects/`에서 JSONL 트랜스크립트를 읽고 hook(`~/.purplemux/hooks.json`)을 통해 실시간 상태(`busy`, `needs-input`, `ready-for-review`)를 구동합니다.
- `~/.purplemux/statusline.sh`를 통해 5시간/7일 할당량을 추적합니다.
- 원클릭 재개, 서버 재시작 시 자동 재개, **권한 확인 건너뛰기(Skip Permission Checks)** 활성화 시 `--dangerously-skip-permissions`를 지원합니다.

### OpenAI Codex
- `~/.codex/sessions/`를 읽고 내장된 속도 제한(rate limit)을 추적합니다.
- **권한 확인 건너뛰기** 활성화 시 `--yolo`를 지원합니다.
- 중복 프로세스를 띄우지 않고 `pt-gptwork-*` 매니페스트를 통해 공유 **GPTWork** Codex tmux 세션(`GPTWORK_CODEX_TUI_TRANSPORT=tmux`)에 직접 연결할 수 있으며, 공유 탭을 닫아도 GPTWork의 세션은 종료되지 않습니다.

### Gemini (`agy`)
- 실시간 JSONL 트랜스크립트 타임라인, 워크스페이스 세션 목록(`/api/agy/sessions`), 상태 hook(`agy-hook.sh`)을 갖춘 네이티브 `agy-cli` 패널을 제공합니다.
- `~/.cache/antigravity-quota-gauge/latest.json`을 읽어 사이드바에 5시간/7일 할당량 막대를 표시합니다.
- `/stats` 분석, **Git 도움말 에이전트(Git Help Agent)**, **데일리 리포트(Daily Reports)**, **권한 확인 건너뛰기**(`--dangerously-skip-permissions`), 빠른 모드 전환(<kbd>⌘⇧G</kbd> / <kbd>Ctrl+Shift+G</kbd>)에 포함됩니다.

### Pi & Oh My Pi (`omp`)
- `~/.pi/` 및 `~/.omp/`를 읽는 전용 패널로 타임라인 스트리밍, `--resume` / `--session` 실행, `session_before_switch` hook을 통한 TUI 내 `/resume` 전환의 실시간 추적을 제공합니다.

## 설정 가능한 CLI 프로필

탭을 열 때마다 같은 CLI 플래그, 모델 재정의, 프롬프트를 매번 다시 입력하는 대신 **설정 (<kbd>⌘,</kbd>) → CLI 프로필**에서 재사용 가능한 **CLI 프로필**을 정의하세요.

프로필은 `~/.purplemux/cli-profiles.json`에 영구 저장됩니다.

### 프로필 필드

| 필드 | 설명 |
|---|---|
| **프로필 이름** | **+** 메뉴, 모바일 새 탭 대화상자, 세션 실행 대화상자에 표시되는 이름(최대 60자) |
| **기본 프로바이더(Base Provider)** | `claude`, `codex`, `agy` (Gemini), `pi`, `omp`, 또는 `custom` |
| **추가 플래그** *(내장 프로바이더용)* | 프로바이더의 실행 명령 뒤에 추가됨 (예: `--model opus`, `--sandbox workspace-write`) |
| **전체 명령어** *(`custom`용)* | 새 터미널 탭 내부에서 실행할 전체 쉘 명령(한 줄, `custom` 선택 시 필수) |
| **기본 프롬프트** *(선택 사항)* | 세션 실행을 통해 실행할 때 초기 프롬프트로 미리 채워짐(또는 실행 시 자동 대기열 등록) |
| **기본으로 Git 워크트리 사용** | 세션 실행에서 이 프로필을 선택할 때 격리된 워크트리 생성을 자동으로 켬 |
| **활성화 스위치** | 프로필을 삭제하지 않고 실행 메뉴 표시 여부 전환 |

### 프리셋 예시

- **Claude Opus Reviewer**: 기본 `claude` · 추가 플래그 `--model opus` · 기본 워크트리 `On` · 기본 프롬프트 `"Review the current branch diff for regressions and missing tests."`
- **Gemini Fast Fix**: 기본 `agy` · 추가 플래그 *(원하는 커스텀 CLI 플래그)* · 기본 워크트리 `On`
- **Custom Aider / Script**: 기본 `custom` · 명령어 `aider --watch-files` · 전용 터미널 탭에서 실행

{% call callout('tip', '원클릭 또는 세션 실행') %}
활성화된 CLI 프로필은 원클릭 실행을 위해 **+** 탭 메뉴에 바로 표시되며, **세션 실행…(Launch Session…)** 내부의 대상 드롭다운에도 나타나 시작 전에 프롬프트, 브랜치 또는 워크트리를 재정의할 수 있습니다.
{% endcall %}

## 다음으로

- **[터미널 & 채팅 모드 (타임라인)](/agentmux/ko/docs/live-session-view/)** — 타임라인, 터미널, 나란히 보기, diff 뷰 간 전환.
- **[Git 워크트리 & 실행 대화상자](/agentmux/ko/docs/worktrees-launch/)** — 격리된 브랜치 워크트리에서 모든 에이전트 또는 프로필 실행.
- **[전체 설정 가이드](/agentmux/ko/docs/settings-reference/)** — 권한 확인 건너뛰기 및 기본 에이전트 프로바이더 구성.
