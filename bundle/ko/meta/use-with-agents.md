---
type: Playbook
title: 에이전트에서 이 가이드 사용하기
description: 읽기 전용 MCP 엔드포인트로 에이전트를 이 가이드에 연결하는 방법, okf-best-practices 스킬을 플러그인으로 또는 직접 설치하는 방법, llms.txt와 페이지별 Markdown과 언어별 아카이브로 가이드를 읽는 방법을 복사해 쓸 수 있는 설정과 함께 설명합니다.
tags: [meta, agents, mcp, skills]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/use-with-agents.md
x-okfbp-source-sha256: "3b086435696c8990e9183b21b917a1c497886eae73235235bb64a49bbeaef97c"
---

# 에이전트에서 이 가이드 사용하기

에이전트는 이 가이드를 네 가지 방법으로 읽을 수 있습니다. MCP 서버, 설치한 스킬, 일반 Markdown 파일, 언어별 아카이브이며, 어느 방법으로 읽어도 텍스트는 웹 페이지와 같습니다. 아래 표를 위에서부터 보고, 에이전트가 지원하는 첫 번째 방법을 고르세요.

| 원하는 것 | 사용할 것 |
|---|---|
| 에이전트가 작업하면서 내용을 찾아보게 하기 | MCP 엔드포인트 |
| 에이전트가 번들을 만들거나 고칠 때 단계를 따르게 하기 | 스킬 |
| 설정 없이 파일 하나, 페이지 하나씩 읽기 | `llms.txt`와 `.md` 주소 |
| 가이드 전체를 오프라인이나 직접 운영하는 검색 인덱스에서 쓰기 | 해당 언어의 아카이브 |

이 가이드는 비공식입니다. 기준은 [OKF 명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)이며, 둘이 다르면 명세를 따릅니다.

## MCP 엔드포인트에 연결하기

엔드포인트는 `https://okf-best-practices.koeda.me/mcp`입니다. Streamable HTTP 전송을 사용하며, 로그인이 필요 없고, 세션을 유지하지 않으며, 읽기 전용입니다.

Claude Code에서는 다음과 같이 합니다.

```sh
claude mcp add --transport http okf-best-practices https://okf-best-practices.koeda.me/mcp
```

그 밖의 클라이언트는 대부분 MCP 구성 파일에 다음과 같은 항목을 씁니다. 파일 이름과 최상위 키는 클라이언트마다 다르므로 해당 클라이언트의 문서를 확인하세요.

```json
{
  "mcpServers": {
    "okf-best-practices": {
      "type": "http",
      "url": "https://okf-best-practices.koeda.me/mcp"
    }
  }
}
```

서버가 제공하는 것은 다음과 같습니다.

| 이름 | 종류 | 하는 일 |
|---|---|---|
| `search` | 도구 | 단어로 페이지를 찾습니다. `lang`, `type`, `tag` 필터를 선택적으로 쓸 수 있습니다. 제목, 주소, 짧은 발췌를 돌려줍니다. |
| `get_page` | 도구 | 경로(`links/links-are-not-dependencies`)나 주소로 지정한 페이지 하나를 Markdown으로 돌려줍니다. |
| `list_pages` | 도구 | `lang`, `type`, `tag`, 섹션으로 필터링한 페이지 목록을 돌려줍니다. |
| 모든 페이지 | 리소스 | 각 페이지는 `.md` 주소를 URI로 갖는 리소스입니다. |
| `okf-best-practices` | 스킬 | 아래에서 설명하는 스킬입니다. MCP의 skills 확장을 통해 파일마다 SHA-256 다이제스트와 함께 제공됩니다. |

서버는 프로토콜의 2026-07-28 개정판과 2025년 개정판을 모두 지원하므로 오래된 클라이언트도 연결할 수 있습니다. 같은 주소에서 오는 요청에는 속도 제한이 있습니다. 요청이 너무 많으면 HTTP 429가 돌아오므로, 잠시 기다린 뒤 다시 시도해야 합니다.

클라이언트 없이 엔드포인트를 확인하려면 다음과 같이 합니다.

```sh
curl -s https://okf-best-practices.koeda.me/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

## 스킬 설치하기

`okf-best-practices` 스킬은 에이전트에게 OKF 번들을 만들고, 변환하고, 고치고, 검사하는 방법을 알려 줍니다. 어떤 버전의 규칙이 적용되는지, 어떤 키를 필수로 할지, 인덱스와 로그를 어떻게 쓸지, 무엇을 검사할지, 무엇을 절대 하지 말아야 하는지를 다룹니다. [Agent Skills](https://agentskills.io/) 형식이므로, 이 형식을 읽을 수 있는 에이전트라면 어디서든 쓸 수 있습니다. 대상 버전은 OKF v0.3입니다. 스킬의 텍스트는 Apache-2.0 라이선스를 따릅니다.

Claude Code 플러그인으로 설치하려면 세션 안에서 다음을 입력합니다.

```text
/plugin marketplace add koedame/okf-best-practices
/plugin install koedame@okf-best-practices
```

또는 셸에서 다음을 실행합니다.

```sh
claude plugin marketplace add koedame/okf-best-practices
claude plugin install koedame@okf-best-practices
```

직접 설치하려면 스킬 디렉터리를 에이전트가 스킬을 찾는 위치에 복사합니다. Claude Code에서는 프로젝트의 `.claude/skills/`, 또는 모든 프로젝트에 적용되는 `~/.claude/skills/`입니다.

```sh
git clone --depth 1 https://github.com/koedame/okf-best-practices.git
mkdir -p ~/.claude/skills
cp -R okf-best-practices/skills/okf-best-practices ~/.claude/skills/
```

같은 파일을 이 사이트의 `https://okf-best-practices.koeda.me/skills/okf-best-practices/` 아래에서도 받을 수 있으며, 진입점은 `SKILL.md`입니다.

MCP에서는 skills 확장을 지원하는 클라이언트가 `skills/list`로 스킬 목록을 가져오고, `skill://okf-best-practices/SKILL.md`부터 스킬의 파일을 리소스로 읽습니다. 파일을 불러오기 전에 목록에 있는 다이제스트와 대조하세요.

## 번들 검사하기

MCP 엔드포인트도 스킬도 여러분의 번들을 검사하지 않으며, 이 가이드에는 설치해서 쓸 검사 도구도 없습니다. 엔드포인트는 읽기만 하므로 파일이 여러분의 컴퓨터 밖으로 나가지 않습니다. 스킬에 들어 있는 것은 규칙과 시험해 볼 명령이지 프로그램이 아닙니다. 번들이 지켜야 할 것(`type` 값, 필수 키)은 프로젝트마다 다르므로, 프로젝트나 팀마다 그 번들에 맞는 작은 검사 도구를 직접 만드세요.

검사 도구의 설계와 명세는 스킬의 `references/checks.md`에 있는 "Writing a checker of your own"에 적혀 있습니다. 무엇을 읽는지, 출력 한 줄의 형식, 종료 코드, 테스트를 다룹니다. 실제로 동작하는 예가 필요하면 [이 가이드의 리포지토리](https://github.com/koedame/okf-best-practices)의 `tools/`를 읽거나, 복제해서 고쳐 쓰세요. Node.js로 쓰였고 이 가이드 고유의 규칙에 묶여 있으며, 지원되는 도구가 아닙니다. [형식은 문서에 적은 규칙이 아니라 검사로 강제하기](../checks/enforce-with-checks-not-prose.md)도 함께 읽어 보세요.

## Markdown 직접 읽기

- [`/llms.txt`](https://okf-best-practices.koeda.me/llms.txt)는 모든 영어 페이지를 한 줄 설명과 함께 나열하고, 각 페이지의 Markdown과 각 언어의 아카이브로 연결합니다.
- 모든 페이지는 주소 끝의 슬래시를 `.md`로 바꾸면 Markdown으로 받을 수 있습니다. 이 페이지라면 `https://okf-best-practices.koeda.me/meta/use-with-agents.md`입니다.
- 각 페이지의 frontmatter는 이 번들의 OKF frontmatter 그대로이므로, 에이전트도 검사 도구와 같은 `type`, `description`, `tags`를 읽습니다.

```sh
curl -s https://okf-best-practices.koeda.me/links/links-are-not-dependencies.md
```

## 가이드 전체 내려받기

언어마다 번들 전체를 담은 `.tar.gz` 아카이브가 하나씩 있으며, 그 언어의 `index.md`, `log.md`, 페이지, 그림이 들어 있습니다.

| 언어 | 아카이브 |
|---|---|
| English | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-en.tar.gz` |
| 日本語 | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-ja.tar.gz` |
| 简体中文 | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-zh-hans.tar.gz` |
| Español | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-es.tar.gz` |
| 한국어 | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-ko.tar.gz` |

```sh
curl -sL https://okf-best-practices.koeda.me/bundle/okf-best-practices-en.tar.gz | tar xz
```

아카이브를 풀면 `okf-best-practices-en/` 디렉터리가 생깁니다. OKF v0.3 번들이므로 어떤 OKF 도구로도 읽을 수 있습니다. 텍스트는 CC BY 4.0을 따르므로, 자체 인덱스에 복사할 때는 저작자 표시를 유지하세요.
