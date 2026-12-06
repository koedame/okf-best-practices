---
type: Practice
title: frontmatter를 둘 수 없는 Markdown은 이유를 적은 제외 표에 보관합니다
description: 일부 Markdown 파일은 OKF frontmatter를 추가하면 깨집니다. 각 파일이나 패턴을 한 줄짜리 이유와 함께 목록으로 만드세요. 파일이 사라진 항목은 검사 도구가 보고하게 해서, 표가 오래된 상태로 방치되지 않게 하세요.
tags: [adoption, checks, exclusions]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/exclusions-need-reasons.md
x-okfbp-source-sha256: "5a81bed5e4323423ae94da99587b92029b673a2a05a0261f8a06697e3fd81253"
---

# frontmatter를 둘 수 없는 Markdown은 이유를 적은 제외 표에 보관합니다

번들 안의 일부 `.md` 파일에는 OKF frontmatter를 달아서는 안 됩니다. 각 파일이나 그 패턴을 한 줄짜리 이유와 함께 표에 넣고, 파일이 사라진 항목은 검사 도구가 표시하게 하세요. 표가 없으면 일부러 frontmatter를 두지 않은 파일과 깜빡 잊은 파일을 구분할 수 없습니다.

## 있었던 일

페이지 약 360개를 마이그레이션하면서, `type`, `title`, `description`을 추가하면 무언가가 깨졌을 Markdown 파일을 네 종류 발견했습니다.

| 종류 | frontmatter를 넣으면 깨지는 이유 |
|---|---|
| 다른 곳으로 복사되는 템플릿 | 템플릿은 에이전트 프롬프트에 복사됩니다. frontmatter까지 프롬프트 안에 들어가게 됩니다. |
| 스크립트가 실행할 때마다 다시 쓰는 보고서 | 다음 실행이 파일을 덮어쓰므로 frontmatter가 사라집니다. 이 파일은 찾아볼 지식이 아니라 출력물입니다. |
| 고정된 벤치마크 입력 | 작업 텍스트와 채점표가 바이트 해시로 고정되어 있습니다. frontmatter를 추가하면 입력이 바뀌어, 알아채지 못하는 사이에 벤치마크의 새 버전이 생깁니다. |
| 다른 곳에서 가져온 파일을 그대로 복사한 사본 | 사본에는 이미 원본의 frontmatter가 있습니다. `type`을 추가하면 더 이상 정확한 사본이 아닙니다. |

명세는 이런 파일을 그대로 두는 것을 허용합니다. `type`이 없거나 비어 있는 `.md` 파일은 개념이 아니며 소비자가 건너뜁니다([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). 하지만 유효성 검사 도구는 이런 파일에 대해 경고해야 합니다(SHOULD, OKF v0.3 §3.2). 공식 유효성 검사 도구를 돌렸을 때 이런 경고가 약 340건 나왔고, 모두 스크립트가 생성한 보고서에서 나온 것이었습니다. 예상된 경고가 수백 건이나 되면, 정말 중요한 경고가 그 속에 묻힙니다. 누군가 마이그레이션을 잊은 새 페이지에 대한 경고입니다.

## 대응

검사 도구는 모든 페이지에 `type`, `title`, `description`을 요구합니다. 제외 표는 검사 도구의 설정에서 읽습니다. 정확한 경로와 패턴은 각각 다른 맵에 두고, 항목마다 값에 이유를 적습니다.

```yaml
excluded_paths:
  team/templates/handoff-prompt.md: "Copied into agent prompts; frontmatter would end up in the prompt"
excluded_globs:
  "reports/*/generated/*.md": "Rewritten by the build script on every run"
  "benchmarks/*/task.md": "Benchmark input pinned by a content hash; frontmatter would change the input"
  "vendor/upstream/*.md": "Verbatim copy of an upstream file, including its own frontmatter"
```

항목과 일치하는 파일은 건너뜁니다. 세 키가 없는 다른 모든 `.md` 파일은 검사에서 실패합니다. 이유가 각 항목의 값이므로, 이유를 쓰지 않고는 경로를 추가할 수 없습니다.

검사 도구는 파일이 더 이상 없는 정확한 경로 항목도 보고합니다.

```
exclusion table: team/templates/handoff-prompt.md no longer exists. Remove this line.
```

이 보고가 없으면 오래전에 삭제된 파일의 항목이 표 끝에 쌓여, 어느 제외가 아직 필요한지 아무도 알 수 없게 됩니다. 이 검사 도구는 정확한 경로만 이렇게 확인합니다. 아무 파일과도 일치하지 않는 패턴은 보고되지 않으므로, 이 점도 패턴을 적게 유지해야 하는 이유입니다.

## 비용과 적용하지 말아야 할 경우

- **제외된 파일은 OKF 소비자에게 보이지 않습니다**. 개념이 아니므로 인덱스에도, 번들을 읽는 도구에도 나타나지 않습니다. 생성된 보고서와 벤치마크 입력은 바로 그렇게 되기를 바랐습니다.
- **패턴은 의도보다 많은 파일과 일치합니다**. `reports/*/generated/*.md` 같은 패턴은 누군가 그 폴더에 직접 쓴 페이지까지 면제합니다. 패턴은 도구만 파일을 쓰는 폴더에만 쓰세요.
- **검토할 파일이 하나 더 늘어납니다**. 새 항목마다 검토자가 이의를 제기할 수 있는 이유가 필요합니다.

번들에 이런 종류의 파일이 없다면 표가 필요 없습니다. 유효성 검사 도구의 경고를 감수할 수 있다면 표 없이 지내도 됩니다. 다만 그러면 잊은 페이지를 알려 주는 경고를 놓치게 됩니다. 도구가 자기 형식으로 읽고, 번들 안에 있을 필요가 전혀 없는 파일은 번들 바깥에 두는 편이 낫습니다. [번들 바깥에 둘 것을 정하기](decide-what-stays-outside.md)를 참고하세요.

## 근거

근거 수준은 `experienced`(경험)입니다. 네 종류 모두, 여러 번들에 걸쳐 Markdown 파일이 약 3,000개 있는 리포지토리를 마이그레이션하는 동안 나왔습니다. 유효성 검사 도구 경고 약 340건이라는 수치는 공식 유효성 검사 도구를 한 번 돌린 결과입니다. 사라진 파일의 항목을 알리는 보고가 몇 번 나왔는지는 집계하지 않았습니다.
