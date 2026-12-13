---
type: Playbook
title: 에이전트에서 이 가이드 사용하기
description: Claude Code, Codex, Gemini CLI, GitHub Copilot, Cursor, OpenCode, Windsurf, Claude Desktop, ChatGPT를 읽기 전용 MCP 엔드포인트로 이 가이드에 연결하는 방법, okf-best-practices 스킬을 설치하는 방법, llms.txt·페이지별 Markdown·언어별 아카이브로 읽는 방법을 복사해서 쓸 수 있는 명령과 함께 설명합니다.
tags: [meta, agents, mcp, skills]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/use-with-agents.md
x-okfbp-source-sha256: "0d9a03d3efa0949017bc88ed3e456702b3160ac56ab9df74ee4a04cbfb5e572c"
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

표의 명령이나 설정으로 에이전트에 추가합니다. 어느 쪽에도 키나 토큰은 필요하지 않습니다.

| 에이전트 | 명령 또는 설정 |
|---|---|
| Claude Code | `claude mcp add --transport http okf-best-practices https://okf-best-practices.koeda.me/mcp` |
| Codex(CLI와 IDE 확장) | `codex mcp add okf-best-practices --url https://okf-best-practices.koeda.me/mcp` |
| Gemini CLI | `gemini mcp add --scope user --transport http okf-best-practices https://okf-best-practices.koeda.me/mcp` |
| GitHub Copilot CLI | `copilot mcp add --transport http okf-best-practices https://okf-best-practices.koeda.me/mcp` |
| OpenCode | `opencode mcp add okf-best-practices --url https://okf-best-practices.koeda.me/mcp` |
| VS Code의 GitHub Copilot | 아래의 `servers` 항목을 `.vscode/mcp.json`에 추가합니다 |
| Cursor | 아래의 `mcpServers` 항목을 `~/.cursor/mcp.json`(모든 프로젝트) 또는 `.cursor/mcp.json`(한 프로젝트)에 추가합니다 |
| Windsurf | 아래의 `serverUrl` 항목을 `~/.codeium/windsurf/mcp_config.json`에 추가합니다 |
| Claude Desktop과 claude.ai | Customize, Connectors, Add custom connector 순서로 열고 URL을 입력한 다음 No sign-in을 선택합니다 |
| ChatGPT | Plugins, Add custom MCP server 순서로 열고 URL을 입력한 다음 No authentication을 선택합니다. 추가할 수 있는지는 요금제와 워크스페이스 설정에 따라 다릅니다 |

이 서버는 공식 MCP Registry에도 `io.github.koedame/okf-best-practices`로 등록되어 있습니다. MCP Registry에서 서버를 찾는 클라이언트가 이를 이용할 수 있습니다.

명령은 아래 항목을 에이전트 자체의 설정 파일에 씁니다. 항목을 직접 붙여 넣어도 같습니다. Gemini CLI는 `--scope user`를 붙이지 않으면 프로젝트에 쓰고, 신뢰하지 않은 폴더에서는 프로젝트의 항목을 무시합니다.

Codex의 `~/.codex/config.toml`입니다.

```toml
[mcp_servers.okf-best-practices]
url = "https://okf-best-practices.koeda.me/mcp"
```

Gemini CLI의 `~/.gemini/settings.json`입니다.

```json
{
  "mcpServers": {
    "okf-best-practices": {
      "url": "https://okf-best-practices.koeda.me/mcp",
      "type": "http"
    }
  }
}
```

VS Code의 GitHub Copilot에서 쓰는 `.vscode/mcp.json`입니다. 최상위 키는 `mcpServers`가 아니라 `servers`입니다.

```json
{
  "servers": {
    "okf-best-practices": {
      "type": "http",
      "url": "https://okf-best-practices.koeda.me/mcp"
    }
  }
}
```

Cursor의 `~/.cursor/mcp.json`입니다.

```json
{
  "mcpServers": {
    "okf-best-practices": {
      "url": "https://okf-best-practices.koeda.me/mcp"
    }
  }
}
```

Windsurf의 `~/.codeium/windsurf/mcp_config.json`입니다. Windsurf에서는 주소의 키가 `serverUrl`입니다.

```json
{
  "mcpServers": {
    "okf-best-practices": {
      "serverUrl": "https://okf-best-practices.koeda.me/mcp"
    }
  }
}
```

OpenCode의 `opencode.jsonc`입니다. 프로젝트에 두거나, 모든 프로젝트에 적용하려면 `~/.config/opencode/opencode.jsonc`에 둡니다.

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "okf-best-practices": {
      "type": "remote",
      "url": "https://okf-best-practices.koeda.me/mcp"
    }
  }
}
```

주소로 원격 서버를 받는 다른 클라이언트도 필요한 정보는 같은 세 가지입니다. 주소, Streamable HTTP 전송 방식, 인증 없음입니다. 파일 이름과 주소의 키는 클라이언트마다 다르므로 해당 클라이언트의 문서를 확인하세요.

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

에이전트에 맞는 행을 고르세요. 어느 방법이든 이 리포지토리의 `skills/okf-best-practices/` 디렉터리를 똑같이 설치합니다.

| 에이전트 | 설치 방법 |
|---|---|
| Claude Code | `/plugin marketplace add koedame/okf-best-practices`를 실행한 다음 `/plugin install koedame@okf-best-practices`를 실행합니다 |
| Codex(CLI와 IDE 확장) | `codex plugin marketplace add koedame/okf-best-practices`를 실행한 다음 `codex plugin add okf-best-practices@koedame`을 실행합니다 |
| Gemini CLI | `gemini extensions install https://github.com/koedame/okf-best-practices`로 스킬과 MCP 서버를 한꺼번에 설치합니다 |
| GitHub Copilot CLI | `copilot plugin marketplace add koedame/okf-best-practices`를 실행한 다음 `copilot plugin install koedame@okf-best-practices`를 실행합니다 |
| 스킬 CLI를 쓸 수 있는 에이전트 | `npx skills add koedame/okf-best-practices`를 실행하고 대상 에이전트를 고릅니다 |
| Claude Desktop과 claude.ai | `okf-best-practices` 디렉터리를 zip으로 묶고, Customize, Skills 순서로 열어 zip을 업로드합니다 |
| 위에 없는 에이전트 | 아래처럼 디렉터리를 직접 복사합니다 |

Claude Code 방법을 셸에서 실행하려면 `claude plugin marketplace add koedame/okf-best-practices`를 실행한 다음 `claude plugin install koedame@okf-best-practices`를 실행합니다.

직접 설치하려면 스킬 디렉터리를 에이전트가 스킬을 찾는 위치에 복사합니다. 프로젝트의 `.agents/skills/`나 모든 프로젝트에 적용되는 `~/.agents/skills/`는 Codex, Gemini CLI, GitHub Copilot, Cursor, OpenCode, Windsurf가 읽습니다. Claude Code는 대신 `.claude/skills/`와 `~/.claude/skills/`를 읽습니다.

```sh
git clone --depth 1 https://github.com/koedame/okf-best-practices.git
mkdir -p ~/.agents/skills
cp -R okf-best-practices/skills/okf-best-practices ~/.agents/skills/
```

스킬은 디렉터리만 따로 복사해도 동작합니다. 링크는 디렉터리 안쪽이나 이 가이드 페이지의 웹 주소만 가리킵니다.

같은 파일을 이 사이트의 `https://okf-best-practices.koeda.me/skills/okf-best-practices/` 아래에서도 받을 수 있으며, 진입점은 `SKILL.md`입니다.

MCP에서는 skills 확장을 지원하는 클라이언트가 `skills/list`로 스킬 목록을 가져오고, `skill://okf-best-practices/SKILL.md`부터 스킬의 파일을 리소스로 읽습니다. 파일을 불러오기 전에 목록에 있는 다이제스트와 대조하세요.

## 번들 검사하기

MCP 엔드포인트도 스킬도 여러분의 번들을 검사하지 않으며, 이 가이드에는 설치해서 쓸 검사 도구도 없습니다. 엔드포인트는 읽기만 하므로 파일이 여러분의 컴퓨터 밖으로 나가지 않습니다. 스킬에 들어 있는 것은 규칙과 시험해 볼 명령이지 프로그램이 아닙니다. 번들이 지켜야 할 것(`type` 값, 필수 키)은 프로젝트마다 다르므로, 프로젝트나 팀마다 그 번들에 맞는 작은 검사 도구를 직접 만드세요.

검사 도구의 설계와 명세는 스킬의 `references/checks.md`에 있는 "Writing a checker of your own"에 적혀 있습니다. 무엇을 읽는지, 출력 한 줄의 형식, 종료 코드, 테스트를 다룹니다. 실제로 동작하는 예가 필요하면 [이 가이드의 리포지토리](https://github.com/koedame/okf-best-practices)의 `tools/`를 읽거나, 복제해서 고쳐 쓰세요. Node.js로 쓰였고 이 가이드 고유의 규칙에 묶여 있으며, 지원되는 도구가 아닙니다. [형식은 문서에 적은 규칙만이 아니라 검사로도 강제하기](../checks/enforce-with-checks-not-prose.md)도 함께 읽어 보세요.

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
