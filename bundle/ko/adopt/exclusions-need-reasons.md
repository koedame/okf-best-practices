---
type: Practice
title: frontmatter를 둘 수 없는 Markdown은 이유를 적은 제외 표에 보관합니다
description: 일부 Markdown 파일은 OKF frontmatter를 추가하면 깨집니다. 각 파일이나 패턴을 한 줄짜리 이유와 함께 목록으로 만드세요. 파일이 사라진 항목은 검사 도구가 보고하게 해서, 표가 오래된 상태로 방치되지 않게 하세요.
tags: [adoption, checks, exclusions]
x-okfbp-nav-title: "제외 표와 이유"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/exclusions-need-reasons.md
x-okfbp-source-sha256: "ac5e17dab8024e609d432d47f29c70aa9345d22d4dd5781aefbb540df756e7e5"
---

# frontmatter를 둘 수 없는 Markdown은 이유를 적은 제외 표에 보관합니다

번들 안의 일부 `.md` 파일에는 OKF frontmatter를 달아서는 안 됩니다. 각 파일이나 그 패턴을 한 줄짜리 이유와 함께 표에 넣고, 파일이 사라진 항목은 검사 도구가 표시하게 하세요. 표가 없으면 일부러 frontmatter를 두지 않은 파일과 깜빡 잊은 파일을 구분할 수 없습니다.

## 있었던 일

페이지 약 360개를 마이그레이션하면서, `type`, `title`, `description`을 추가하면 무언가가 깨졌을 Markdown 파일을 네 종류 발견했습니다.

| 종류 | frontmatter를 넣으면 깨지는 이유 |
|---|---|
| 다른 곳으로 복사되는 템플릿 | 템플릿이 에이전트 프롬프트에 복사되므로 frontmatter까지 프롬프트에 들어갑니다. |
| 스크립트가 실행할 때마다 다시 쓰는 보고서 | 다음 실행이 파일을 덮어쓰므로 frontmatter가 사라집니다. 이 파일은 찾아볼 지식이 아니라 출력물입니다. |
| 고정된 벤치마크 입력 | 작업 텍스트와 채점표가 바이트 해시로 고정되어 있습니다. frontmatter를 추가하면 입력이 바뀌어, 알아채지 못하는 사이에 벤치마크의 새 버전이 생깁니다. |
| 다른 곳에서 가져온 파일을 그대로 복사한 사본 | 사본에는 이미 원본의 frontmatter가 있어서, `type`을 추가하면 원본과 똑같은 사본이 아니게 됩니다. |

명세에서는 이런 파일을 그대로 두어도 됩니다. `type`이 없거나 비어 있는 `.md` 파일은 개념이 아니며 소비자가 건너뜁니다([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). 다만 유효성 검사 도구는 이런 파일을 만나면 경고해야 합니다(SHOULD, OKF v0.3 §3.2). 공식 유효성 검사 도구를 돌렸을 때 이런 경고가 약 340건 나왔습니다. 대부분은 스크립트가 생성한 보고서(약 300건)에서 나왔고, 나머지는 벤치마크 입력과 결과(약 40건), 템플릿(3건), 그대로 복사한 사본(2건)에서 나왔습니다. 예상된 경고가 수백 건이나 되면, 누군가 마이그레이션을 잊은 새 페이지처럼 정말 봐야 할 경고가 그 속에 묻힙니다.

## 대응

검사 도구는 모든 페이지에 `type`, `title`, `description`을 요구합니다. 제외 표는 검사 도구의 설정에 두는데, 정확한 경로와 패턴은 서로 다른 맵에 넣고 항목마다 값에 이유를 적습니다.

```yaml
excluded_paths:
  team/templates/handoff-prompt.md: "Copied into agent prompts; frontmatter would end up in the prompt"
excluded_globs:
  "reports/*/generated/*.md": "Rewritten by the build script on every run"
  "benchmarks/*/task.md": "Benchmark input pinned by a content hash; frontmatter would change the input"
  "vendor/upstream/*.md": "Verbatim copy of an upstream file, including its own frontmatter"
```

항목과 일치하는 파일은 건너뛰고, 그 밖에 세 키가 없는 `.md` 파일은 모두 검사에서 실패합니다. 이유를 항목의 값으로 적게 되어 있으므로, 이유를 쓰지 않고는 경로를 추가할 수 없습니다.

검사 도구는 파일이 더 이상 없는 정확한 경로 항목도 보고합니다.

```
exclusion table: team/templates/handoff-prompt.md no longer exists. Remove this line.
```

더 이상 어떤 파일과도 일치하지 않는 패턴도 같은 방식으로 보고합니다.

```
exclusion table: reports/old/generated/*.md matches no page. Remove this line.
```

이런 보고가 없으면 오래전에 삭제된 파일의 항목이 표 끝에 쌓여, 어느 제외가 아직 필요한지 아무도 알 수 없게 됩니다.

## 비용과 적용하지 말아야 할 경우

- **제외된 파일은 OKF 소비자에게 보이지 않습니다**. 개념이 아니므로 인덱스에도, 번들을 읽는 도구에도 나타나지 않습니다. 생성된 보고서와 벤치마크 입력은 바로 그렇게 되기를 바랐습니다.
- **패턴은 의도보다 많은 파일과 일치합니다**. `reports/*/generated/*.md` 같은 패턴을 쓰면 누군가 그 폴더에 직접 쓴 페이지까지 면제됩니다. 패턴은 도구만 파일을 쓰는 폴더에만 쓰세요.
- **검토할 파일이 하나 더 늘어납니다**. 새 항목을 넣을 때마다, 검토자가 읽고 반대할 수도 있도록 이유를 적어야 합니다.

번들에 이런 종류의 파일이 없다면 표가 필요 없습니다. 유효성 검사 도구의 경고를 감수할 수 있다면 표 없이 지내도 됩니다. 다만 그러면 잊은 페이지를 알려 주는 경고를 놓치게 됩니다. 도구가 자기 형식으로 읽고, 번들 안에 있을 필요가 전혀 없는 파일은 번들 바깥에 두는 편이 낫습니다. [번들 바깥에 둘 것을 정하기](decide-what-stays-outside.md)를 참고하세요.

## 근거

근거 수준은 `measured`(측정)입니다. 문서의 사본에서 측정했는데, 여러 번들에 걸친 Markdown 파일 약 3,000개 가운데 약 1,700개가 개념이었고 제외 표에는 항목이 7개(정확한 경로 3개, 패턴 4개) 있었습니다.

- **표가 있으면 잊은 페이지가 예상된 경고와 구분됩니다**. 표를 그대로 두었을 때 검사 도구는 문제 0건, 공식 유효성 검사 도구는 경고 약 340건을 보고했습니다. 이어서 무작위로 고른 개념 하나에서 frontmatter를 지우고 둘 다 다시 돌리는 일을, 매번 다른 페이지로 20번 반복했습니다. 유효성 검사 도구는 매번 잊은 페이지를 같은 종류의 경고 약 340건 중 1건으로 나열했고, 검사 도구는 매번 그 페이지를 지목한 문제를 정확히 1건 보고했습니다. 표를 비우자 검사 도구도 문제를 약 340건 보고했고, 잊은 페이지는 역시 그중 1건이었습니다.
- **사라진 항목이 보고됩니다**. 존재하지 않는 파일의 정확한 경로와 아무것과도 일치하지 않는 패턴을 추가했습니다. 검사 도구는 둘 다 보고했고, 각각 지워야 할 줄을 알려 주었습니다.
- **모든 항목에 이유가 있습니다**. 표의 이력을 보면 항목 7개 모두 추가된 날부터 이유가 적혀 있었습니다. 3개는 마이그레이션 첫날에, 패턴 4개는 그 뒤에 추가되었습니다. 아직 지운 항목이 없어서 실제 표에서 사라진 항목 보고가 나온 적은 없고, 이 보고가 동작한다는 것은 위의 시험으로만 알고 있습니다.

수치는 번들 안에 생성된 파일과 고정된 파일이 얼마나 있는지에 따라 달라집니다. 네 종류 모두 마이그레이션하는 동안 나왔습니다.
