---
title: 노트 (AI 데일리 리포트)
description: 사용자가 선택한 AI 프로바이더가 로컬에서 생성하는 Claude, Codex, Gemini 세션의 하루 마감 Markdown 요약.
eyebrow: AI 에이전트 & 모드
permalink: /ko/docs/notes-daily-report/index.html
---
{% from "docs/callouts.njk" import callout %}

하루를 마무리할 때 **agentmux**는 **Claude Code**, **Codex**, **Gemini (`agy`)** 전반의 세션 트랜스크립트를 읽어 **노트** (<kbd>⌘⇧E</kbd> / <kbd>Ctrl+Shift+E</kbd>) 안에 한 줄 요약과 프로젝트별 Markdown 리포트를 작성할 수 있습니다.

## 하루마다 제공되는 내용

- **한 줄 요약** — 노트 목록에 표시되는 간결한 브리핑.
- **상세 보기** — 프로젝트별로 묶인 확장 가능한 Markdown 리포트(H3 주제 섹션, 불릿 하이라이트, 세션 수 및 Est. API Value 헤더 포함).

## 리포트 생성 및 AI 프로바이더 선택

리포트는 노트 화면에서 필요할 때 생성합니다(**생성(Generate)**, **다시 생성(Regenerate)**, 또는 누락된 날짜를 순차적으로 채우는 **모두 생성(Generate all)**).

요약을 작성할 AI CLI는 **설정 (<kbd>⌘,</kbd>) → 에이전트 → 데일리 리포트 에이전트**에서 선택할 수 있습니다:

- **Claude** (`claude`)
- **Codex** (`codex`)
- **Gemini (`agy`)** (`agy`)

{% call callout('note', '언어는 앱 설정을 따릅니다') %}
리포트는 **agentmux**에 설정된 언어(지원되는 11개 언어 모두)로 생성됩니다. **설정 → 일반**에서 언어를 바꾼 뒤 **다시 생성**을 클릭하면 해당 날짜의 리포트를 그 언어로 다시 작성합니다.
{% endcall %}

## 저장 위치 & 단축키

| 항목 | 경로 / 키 |
|---|---|
| 사이드바 | **Notes** 항목 |
| 단축키 | <kbd>⌘⇧E</kbd> (macOS) · <kbd>Ctrl+Shift+E</kbd> (Linux/Windows) |
| 저장 경로 | `~/.purplemux/stats/daily-reports/<date>.json` |

모든 트랜스크립트와 생성된 리포트는 `~/.purplemux/` 아래 로컬에만 저장됩니다.

## 다음으로

- **[사용량, 할당량 & /stats](/agentmux/ko/docs/usage-rate-limits/)** — 멀티 프로바이더 토큰 차트와 Est. API Value KPI.
- **[전체 설정 가이드](/agentmux/ko/docs/settings-reference/)** — 데일리 리포트 에이전트 프로바이더 변경.
- **[키보드 단축키](/agentmux/ko/docs/keyboard-shortcuts/)** — 노트 열기 <kbd>⌘⇧E</kbd> 포함 전체 단축키.
