---
title: 사이드바 & 에이전트 옵션
description: 드래그 앤 드롭으로 사이드바 바로가기 순서 변경 및 숨기기, 퀵 프롬프트 관리, 설정 → 에이전트에서 기본 플래그와 프로바이더 구성.
eyebrow: 커스터마이즈
permalink: /ko/docs/sidebar-options/index.html
---
{% from "docs/callouts.njk" import callout %}

드래그 앤 드롭을 사용해 하단 **사이드바** 바로가기 막대와 채팅 입력 위 **퀵 프롬프트** 막대를 모두 원하는 대로 구성하고, **설정 (<kbd>⌘,</kbd>) → 에이전트**에서 AI 에이전트의 전역 기본값을 설정할 수 있습니다.

## 사이드바 항목

**설정 → 사이드바 항목**을 엽니다. 각 항목은 사이드바 하단의 아이콘 버튼을 제어합니다:

- 그립 핸들을 **드래그**하여 기본 제공 바로가기와 커스텀 바로가기의 순서를 모두 바꿉니다.
- 스위치를 **토글**하여 링크를 삭제하지 않고 숨깁니다.
- **항목 추가(Add Item)** — **이름**을 입력하고, 검색 가능한 `lucide-react` **아이콘**을 고른 뒤, 임의의 `http(s)://` **URL**을 지정합니다.
- 커스텀 항목을 **수정 / 삭제**하거나 **기본값으로 재설정(Reset to Default)**으로 기본 항목을 복원합니다.

## 퀵 프롬프트

**설정 → 퀵 프롬프트**를 열어 채팅/타임라인 입력 바 위의 원클릭 칩을 커스터마이즈합니다:

- 기본 제공 칩(**Commit** `/commit-commands:commit`, **Simplify** `/simplify`)을 켜고 끄거나 순서를 바꿀 수 있습니다.
- **프롬프트 추가(Add prompt)**를 클릭해 여러 줄 프롬프트나 슬래시 커맨드를 저장하고, 그립을 드래그해 순서를 바꾸며, 커스텀 항목을 언제든 수정 또는 삭제할 수 있습니다.

## 에이전트 옵션 (**설정 → 에이전트**)

이 설정들은 대시보드에서 실행되는 새 에이전트 세션과 AI 도우미의 동작을 결정합니다:

### 권한 확인 건너뛰기 (Skip Permission Checks)

활성화하면 agentmux가 새 세션에 프로바이더별 비대화형 플래그를 자동으로 전달합니다:

| 에이전트 | 전달되는 플래그 |
|---|---|
| **Claude Code** | `--dangerously-skip-permissions` |
| **Codex** | `--yolo` |
| **Gemini (`agy`)** | `--dangerously-skip-permissions` |

{% call callout('warning', '신뢰할 수 있는 저장소에만 사용하세요') %}
**권한 확인 건너뛰기**를 켜면 에이전트가 매 단계 확인을 묻지 않고 툴을 실행하고 파일을 편집합니다. 신뢰할 수 있는 저장소나 격리된 Git 워크트리 안에서 작업할 때만 활성화하세요.
{% endcall %}

### 에이전트와 함께 터미널 표시 (Show Terminal with Agent)

- **켜짐 (기본값)** — 새 에이전트 탭을 **채팅/타임라인** 뷰와 **raw 터미널**이 나란히 분할된 상태로 엽니다.
- **꺼짐** — 터미널을 접은 상태로 열어 채팅/타임라인이 창을 가득 채우도록 합니다(언제든 <kbd>⌘⇧T</kbd> / <kbd>Ctrl+Shift+T</kbd>로 터미널 모드로 전환할 수 있습니다).

### Git 도움말 에이전트 & 데일리 리포트 에이전트

- **Git 도움말 에이전트(Git Help Agent)** — 실패한 Git Sync 토스트에서 **에이전트에게 물어보기(Ask Agent)**를 클릭할 때 대상으로 사용할 프로바이더(**Claude**, **Codex**, 또는 **Gemini (`agy`)**)를 선택합니다.
- **데일리 리포트 에이전트(Daily Report Agent)** — **노트**에서 일일 Markdown 요약을 생성할 프로바이더(**Claude**, **Codex**, 또는 **Gemini (`agy`)**)를 선택합니다.

## 다음으로

- **[전체 설정 가이드](/agentmux/ko/docs/settings-reference/)** — 12개 설정 탭 전체 레퍼런스.
- **[지원 에이전트 & CLI 프로필](/agentmux/ko/docs/agents-cli-profiles/)** — 작업별 에이전트 플래그와 기본 워크트리 저장.
- **[테마 & 폰트](/agentmux/ko/docs/themes-fonts/)** — 모양, 글꼴 크기, 사용자 지정 줄 간격.
