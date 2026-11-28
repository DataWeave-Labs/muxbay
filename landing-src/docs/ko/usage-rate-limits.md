---
title: 사용량, 할당량 & /stats
description: Claude, Codex, Gemini (agy)의 실시간 5시간 및 7일 할당량 게이지와 Est. API Value KPI를 포함한 멀티 프로바이더 /stats v4 분석.
eyebrow: AI 에이전트 & 모드
permalink: /ko/docs/usage-rate-limits/index.html
---
{% from "docs/callouts.njk" import callout %}

작업 도중 속도 제한(rate limit)에 걸리면 흐름이 끊깁니다. **agentmux**는 **Claude Code**, **Codex**, **Gemini (`agy`)**의 **5시간** 및 **7일** 할당량 게이지를 사이드바에 바로 표시하고, 로컬 멀티 프로바이더 **`/stats`** 분석 대시보드를 제공합니다.

## 멀티 프로바이더 사이드바 할당량 게이지

사이드바 하단의 **5h** 및 **7d** 막대는 사용 비율, 리셋까지 남은 시간, 그리고 옅은 속도 예측 막대를 표시합니다:

| 프로바이더 | 데이터 소스 |
|---|---|
| **Claude Code** | `~/.purplemux/statusline.sh`가 `/api/status/statusline`으로 전송하는 Claude statusline JSON |
| **Codex** | 내장 Codex 세션 속도 제한 추적 |
| **Gemini (`agy`)** | `~/.cache/antigravity-quota-gauge/latest.json` (`antigravity-quota-gauge` 생성) |

### 색상 임계값

| 사용량 | 색상 |
|---|---|
| 0–49 % | 틸(Teal) — 여유 있음 |
| 50–79 % | 호박색(Amber) — 속도 조절 필요 |
| 80–100 % | 빨간색(Red) — 윈도우 한도 임박 |

{% call callout('tip', '단순 비율보다 유용한 예측 막대') %}
각 실선 막대 뒤의 옅은 막대는 현재 소진 속도가 유지될 경우 윈도우가 리셋되기 전에 도달할 예상 사용량을 보여 주어 100 %에 닿기 전에 미리 경고해 줍니다.
{% endcall %}

## `/stats` 대시보드 (<kbd>⌘⇧U</kbd> / <kbd>Ctrl+Shift+U</kbd>)

사이드바나 <kbd>⌘⇧U</kbd> / <kbd>Ctrl+Shift+U</kbd>로 사용량 분석을 엽니다. **Claude**, **Codex**, **Gemini**, 또는 **통합(`Claude + Codex + Gemini`)** 뷰를 조회할 수 있습니다:

### 개요 카드 & **Est. API Value**

네 개의 KPI 카드 — **총 세션(Total sessions)**, **Est. API Value (전체)**, **Est. API Value (오늘)**, **Est. API Value (이번 달)** — 가 전기 대비 추세와 함께 표시됩니다.

{% call callout('note', '"Est. API Value"의 의미') %}
Claude, Codex, Gemini 간의 활동량을 동일한 기준으로 비교할 수 있도록 토큰 사용량을 공개 API 요금으로 환산했습니다. 정액제 구독(Claude Pro/Max, ChatGPT Plus/Pro, Google AI 플랜)을 사용 중이라면 **Est. API Value**는 월 청구 금액이 아니라 API 환산 사용량입니다.
{% endcall %}

### 차트 & 세부 분석

- **모델별 토큰 사용량** — 모델과 토큰 유형(입력, 출력, 캐시 읽기, 캐시 쓰기)으로 나뉜 일별 누적 막대 그래프.
- **프로젝트별 세부 내역** — 작업 디렉토리별 세션, 메시지, 토큰, Est. API Value 및 드릴다운 차트.
- **활동 & 연속 기록(Streaks)** — 30일 활동 곡선과 최장 연속 일수, 현재 연속 일수, 활동 일수, 일평균 세션 수.
- **주간 타임라인** — 주간 동시 작업 패턴을 보여주는 요일 × 시간 히트맵.

## 정확도 & 캐시 v4

통계 엔진(`~/.purplemux/stats/cache.json`, `CACHE_VERSION = 4`)은 로컬 JSONL 트랜스크립트(`~/.claude/projects/`, `~/.codex/sessions/`, Gemini 트랜스크립트)를 완전히 오프라인으로 읽고 세 가지 정확도 보정 장치를 적용합니다:

- **`usageId` 기반 파일 간 중복 제거** — 재개되거나 겹친 JSONL 로그가 이중 집계되지 않도록 방지합니다.
- **합성 메시지 필터링** — 툴 결과만 담긴 `user` 항목이 사람의 프롬프트로 부풀려 집계되지 않도록 걸러냅니다.
- **로컬 시간대 버킷팅** — 일별·시간별 차트가 UTC가 아닌 사용자의 로컬 시계에 맞춰 정렬됩니다.

## 다음으로

- **[노트 (AI 데일리 리포트)](/agentmux/ko/docs/notes-daily-report/)** — 이러한 세션을 바탕으로 생성되는 하루 마감 Markdown 요약.
- **[지원 에이전트 & CLI 프로필](/agentmux/ko/docs/agents-cli-profiles/)** — Claude, Codex, Gemini (`agy`) 설정 세부 정보.
- **[데이터 디렉토리](/agentmux/ko/docs/data-directory/)** — `~/.purplemux/stats/` 캐시 저장 구조.
