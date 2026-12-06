---
type: Pitfall
title: 템플릿에서 복사한 페이지는 type Template을 그대로 가집니다
description: 템플릿 파일 자체가 type이 Template인 개념이면, 복사한 페이지는 틀린 type으로 시작하는데도 명세상으로는 아무 문제가 없습니다. 기대하는 type을 디렉터리와 연결하고, 바꿔야 할 줄을 검사가 알려 주게 하세요.
tags: [frontmatter, type, templates]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/template-type-left-behind.md
x-okfbp-source-sha256: "5f372e6dd1f99551c11b08c45d766b28e2e6738197e2e7b83691533acc4ec8e9"
---

# 템플릿에서 복사한 페이지는 type Template을 그대로 가집니다

번들 안에 있는 템플릿에도 다른 모든 페이지처럼 `type`이 필요하고, 가장 자연스러운 값은 `Template`입니다. 그러면 그 템플릿에서 복사한 페이지는 누군가 잊지 않고 바꿀 때까지 모두 `type: Template`을 물려받습니다. 이 빈틈을 발견했을 때 검사를 추가했습니다. 기록을 보면 템플릿의 type을 가진 채 커밋된 기록은 하나도 없었으므로, 검사가 몇 개를 막았는지는 알 수 없습니다.

## 상황

의사 결정 기록은 한 디렉터리에 모여 있고, 그 옆에 템플릿 파일이 있습니다. 자체 규칙에서 번들의 모든 페이지에 `type`을 요구하므로, 템플릿에도 `type`이 있습니다.

```markdown
---
type: Template  # change to Decision after copying
title: "DR-XXXX: Title"
description: What was decided, in one sentence
# status: draft while proposed; deprecated plus superseded_by when replaced
---
```

작성자는 파일을 복사해 제목, 설명, 본문을 채우고 커밋합니다. 주석을 읽지 않으면 새 기록에는 `type: Template`이 그대로 남습니다.

일반적인 검사로는 이것을 잡지 못합니다. 직접 시험해 보았습니다. [명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)는 어떤 타입이든 받아들입니다(OKF v0.3 §4.1). 어휘 검사도 통과합니다. 템플릿 자체에 필요해서 `Template`을 어휘에 넣어 두었기 때문입니다. 이 기록은 유효한 개념이지만 종류가 틀렸습니다. `type: Decision`으로 거르는 독자에게는 보이지 않고, 인덱스 줄은 이상해 보이지 않습니다.

번들 사본에서 템플릿을 복사해 새 기록을 만들고, 제목과 설명만 채운 뒤 인덱스 줄을 추가해 공식 유효성 검사 도구를 실행했습니다. 새 기록에 대해서는 아무것도 보고하지 않았습니다.

## 대응

기대하는 type을 위치와 연결했습니다. 의사 결정 기록 디렉터리에서는 템플릿을 제외한 모든 페이지가 `type: Decision`이어야 합니다. 메시지는 바꿔야 할 줄과 짐작되는 원인을 알려 줍니다.

```text
decisions/0042-cache-invalidation.md: a decision record has type Decision. Copied from the template? Change "type: Template" to "type: Decision"
```

검사는 템플릿에 type을 붙인 바로 그 변경에서 추가했으므로, 검사가 없던 기간은 없습니다. 그 뒤로 기록이 약 35개 추가되었습니다. `type: Template`인 채로 리포지토리에 들어온 기록은 없었고, 템플릿의 주석 줄이 남아 있는 기록도 없었습니다. 버전 이력 전체에서 `type: Template`을 검색하면 템플릿 자체만 나옵니다. 검사는 커밋 전에 실행되고 로그를 남기지 않으므로, 작성자를 몇 번 멈춰 세웠는지는 모릅니다.

템플릿의 `type` 줄에도 같은 안내를 인라인 주석으로 넣어, 작성자가 frontmatter를 편집할 때 자연스럽게 눈이 가게 했습니다. YAML은 `#` 뒤의 텍스트를 주석으로 취급하므로 템플릿은 여전히 `type: Template`으로 파싱됩니다.

템플릿의 같은 주석에는 `status` 안내도 있습니다. 제안 중인 기록에는 `status: draft`가 필요하고, 대체된 기록에는 `superseded_by`와 함께 `status: deprecated`가 필요합니다(OKF v0.3 §5.4). 페이지에 frontmatter를 추가할 때 쓰는 명령에도 두 경우를 위한 옵션을 추가했으므로, 작성자가 키를 직접 입력하지 않아도 됩니다. [status 값은 세 가지](../trust/three-status-values.md)와 [삭제하지 말고 대체하기](../people/supersede-dont-delete.md)를 참고하세요.

## 다른 방법

템플릿에 `type`을 아예 두지 않을 수도 있습니다. `type`이 없거나 비어 있는 파일은 개념이 아니며 독자가 건너뜁니다(OKF v0.3 §3.2). 그러면 복사한 페이지에도 `type`이 없으므로, "type이 필요하다"는 검사가 특별한 규칙 없이 이를 잡아냅니다. 공식 유효성 검사 도구도 이런 파일에 경고를 냅니다("개념이 아님"). 같은 시험용 사본에서 `type` 줄을 지웠을 때 확인했습니다. 대신 비용이 다른 곳으로 옮겨 갑니다. 의도적으로 개념에서 뺀 Markdown 파일 목록에 템플릿을 이유와 함께 올려야 하고([제외에는 이유가 필요합니다](../adopt/exclusions-need-reasons.md) 참고), 완전한 frontmatter 블록이 어떤 모습인지 템플릿으로 보여 줄 수 없게 됩니다. 여기서는 템플릿을 개념으로 두고 디렉터리 규칙을 추가했습니다.

## 비용

검사 도구에 디렉터리를 기준으로 하는 규칙이 하나 늘어납니다. 의사 결정 기록이 여러 곳에 있을 수 있다면, 규칙이 그 기록을 알아볼 방법(파일 이름 패턴 등)이 필요합니다. 페이지가 모두 같은 type을 쓰고 보통 템플릿에서 시작하는 디렉터리라면, 어디든 같은 방식을 쓰세요.

## 근거

근거 수준은 `measured`(측정)입니다. 의사 결정 기록의 사본에서 실험 하나를 한 번 실행해 빈틈을 측정했습니다. 템플릿에서 복사해 `type: Template`인 기록은 공식 유효성 검사 도구를 아무 결과 없이 통과하고, 직접 만든 검사 도구는 바꿔야 할 줄을 알려 줍니다. 대신 `type` 줄을 지우면, 유효성 검사 도구는 그 파일이 개념이 아니라고 경고하고, 직접 만든 검사 도구는 type이 없다고 알려 줍니다.

소규모 팀이 관리하는 리포지토리 하나의 버전 이력도 검색했습니다. 템플릿에 type을 붙인 뒤 추가된 기록 약 35개를 통틀어, 템플릿 말고는 `type: Template`을 가진 페이지가 한 번도 없었습니다. 이 수는 틀린 type이 커밋되지 않았다는 것을 보여 줍니다. 검사가 몇 개를 막았는지는 보여 주지 못합니다. 검사는 처음부터 있었고, 커밋 전의 실행은 기록되지 않기 때문입니다.

번들에 이미 템플릿이 있다면, 템플릿 파일 밖에서 `type: Template`을 검색해 보세요. 그 개수가 바로 이 페이지에서 말하는 페이지 수입니다.
