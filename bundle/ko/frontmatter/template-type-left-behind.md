---
type: Pitfall
title: 템플릿에서 복사한 페이지는 type Template을 그대로 가집니다
description: 템플릿 파일 자체가 type이 Template인 개념이면, 거기서 복사한 페이지는 틀린 type으로 시작하고 명세는 아무 말도 하지 않습니다. 기대하는 type을 디렉터리에 묶고, 바꿀 줄을 검사가 짚어 주게 하십시오.
tags: [frontmatter, type, templates]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/template-type-left-behind.md
x-okfbp-source-sha256: "c426fc04f0cadce12710c21d912d1e330f6f271ea2d99cfc599436695ccb4d5a"
---

# 템플릿에서 복사한 페이지는 type Template을 그대로 가집니다

번들 안에 있는 템플릿에도 다른 모든 페이지처럼 `type`이 필요하고, 가장 자연스러운 값은 `Template`입니다. 그러면 그 템플릿에서 복사한 모든 페이지가, 누군가 바꾸는 것을 기억할 때까지 `type: Template`을 물려받습니다. 이 틈을 발견했을 때 이를 위한 검사를 추가했고, 빠져나간 페이지가 몇 개인지는 세지 않았습니다.

## 상황

우리의 의사 결정 기록은 한 디렉터리에 있고, 그 옆에 템플릿 파일이 있습니다. 우리 규칙은 번들의 모든 페이지에 `type`을 요구하므로 템플릿에도 하나가 있습니다.

```markdown
---
type: Template  # change to Decision after copying
title: "DR-XXXX: Title"
description: What was decided, in one sentence
# status: draft while proposed; deprecated plus superseded_by when replaced
---
```

쓰는 사람은 파일을 복사해 제목, 설명, 본문을 채우고 커밋합니다. 주석을 읽지 않으면 새 기록에는 `type: Template`이 그대로 남습니다.

일반적인 검사로는 이것을 잡지 못합니다. [명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)는 어떤 타입이든 받아들입니다(OKF v0.3 §4.1). 어휘 검사도 통과합니다. `Template`이 어휘에 있기 때문이고, 템플릿 자체에 필요합니다. 이 기록은 종류가 틀린 유효한 개념입니다. `type: Decision`으로 거르는 독자에게는 보이지 않고, 인덱스 줄은 평범해 보입니다.

## 우리가 한 일

기대하는 type을 위치에 묶었습니다. 의사 결정 기록 디렉터리에서는 템플릿을 제외한 모든 페이지가 `type: Decision`이어야 합니다. 메시지는 바꿀 줄과 있을 법한 원인을 알려 줍니다.

```text
decisions/0042-cache-invalidation.md: a decision record has type Decision. Copied from the template? Change "type: Template" to "type: Decision"
```

템플릿에는 `type` 줄에 인라인 주석으로 같은 안내도 들어 있어서, 쓰는 사람이 frontmatter를 편집할 때 눈이 가는 자리에 있습니다. YAML은 `#` 뒤의 텍스트를 주석으로 취급하므로 템플릿은 여전히 `type: Template`으로 파싱됩니다.

템플릿의 같은 주석이 `status`도 다룹니다. 제안된 기록에는 `status: draft`가 필요하고, 대체된 기록에는 `superseded_by`와 함께 `status: deprecated`가 필요합니다(OKF v0.3 §5.4). 페이지에 frontmatter를 추가하는 데 쓰는 명령에는 두 가지에 대한 옵션이 생겨서, 쓰는 사람이 키를 손으로 입력하지 않아도 됩니다. [status 값은 세 가지](../trust/three-status-values.md)와 [삭제하지 말고 대체하기](../people/supersede-dont-delete.md)를 참고하십시오.

## 다른 방법

템플릿에 `type`을 아예 두지 않을 수도 있습니다. 비어 있지 않은 `type`이 없는 파일은 개념이 아니며 독자가 건너뜁니다(OKF v0.3 §3.2). 그러면 복사한 페이지에도 `type`이 없고, "type이 필요하다"는 검사가 특별한 규칙 없이 이를 잡습니다. 대신 비용이 다른 곳으로 옮겨 갑니다. 일부러 개념이 아닌 Markdown 파일의 목록에 템플릿을 이유와 함께 올려야 하고([제외에는 이유가 필요합니다](../adopt/exclusions-need-reasons.md) 참고), 템플릿이 더는 완전한 frontmatter 블록이 어떤 모습인지 쓰는 사람에게 보여 주지 못합니다. 우리는 템플릿을 개념으로 두고 디렉터리 규칙을 추가했습니다.

## 드는 비용

검사 도구에 디렉터리를 기준으로 하는 규칙 하나가 늘어납니다. 의사 결정 기록이 여러 곳에 있을 수 있다면, 규칙이 그것들을 알아볼 방법(파일 이름 패턴 등)이 필요합니다. 페이지들이 하나의 type을 공유하고 보통 템플릿에서 시작하는 모든 디렉터리에 같은 방식을 쓰십시오.

## 근거

`reasoned`입니다. 템플릿의 type이 모든 사본에 넘어간다는 것을 알아채고 검사와 주석을 추가했습니다. 검사가 생기기 전에 틀린 type으로 커밋된 기록이 있었다면 몇 개였는지는 기록하지 않았습니다. 여러분의 번들에 이미 템플릿이 있다면, 템플릿 파일 밖에서 `type: Template`을 검색해 보십시오. 그 개수가 이 페이지가 다루는 수입니다.
