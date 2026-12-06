---
type: Practice
title: 타입 어휘를 작은 표 하나로 정합니다
description: 명세는 type 값을 등록하지 않으므로 목록을 직접 정하지 않으면 번들이 유사한 말들로 흩어집니다. 허용하는 타입을 표 하나에 두고, 그 밖의 타입은 표를 메시지에 담아 거부하며, 표와 작성 규칙과 검사를 같은 변경에서 바꾸십시오.
tags: [frontmatter, type, checks]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/fix-the-type-vocabulary.md
x-okfbp-source-sha256: "b2f93a68ac83adc6ade0ceb7044ea80caabafa475ce20d2e4a2000b8db3fdbcf"
---

# 타입 어휘를 작은 표 하나로 정합니다

어떤 문자열이든 유효한 `type`이므로, 번들 밖의 어떤 것도 `Playbook`, `Runbook`, `How-to`가 세 디렉터리에서 같은 뜻으로 쓰이는 것을 막아 주지 않습니다. 우리는 허용하는 타입을 열두 개쯤의 항목으로 이루어진 표 하나에 두고, 검사가 그 밖의 것을 거부합니다. 이것은 우리가 정하고 강제하는 규칙이며 측정한 것이 아닙니다.

## 명세가 열어 둔 것

[명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)에서 `type`은 `Metric`, `Playbook`, `Reference` 같은 짧은 문자열입니다. "OKF does not register type values centrally. Consumers MUST accept unknown types"(OKF는 type 값을 중앙에서 등록하지 않습니다. 소비자는 알 수 없는 타입을 받아들여야 합니다) (OKF v0.3 §4.1). 조직 사이를 오가도록 만든 형식이라면 옳은 선택입니다. 타입이 새롭다는 이유로 번들을 거부해서는 안 되기 때문입니다. 한편 이는 어휘를 정할 수 있는 곳이 생산자 쪽, 곧 여러분의 번들뿐이라는 뜻이기도 합니다.

## 우리가 한 일

허용하는 타입은 설정 표 하나에 있습니다. 번들의 작성 규칙에도 같은 목록이 있고, 각 타입을 언제 쓰는지 한 줄씩 적혀 있습니다. 직접 만든 검사 도구가 표를 읽어, `type`이 표에 없는 페이지를 거부합니다.

다음은 이 가이드가 쓰는 어휘이며, 복사해서 고쳐 쓸 수 있는 표입니다.

| type | 쓰는 곳 |
|---|---|
| Overview | 한 절이나 번들이 무엇인지 설명하는 진입점 |
| Concept | 형식의 아이디어나 일부를 설명한 것 |
| Practice | 해야 할 일과, 그것이 통한다는 것을 어떻게 아는지 |
| Pitfall | 잘못된 일과, 그에 대해 한 일 |
| Comparison | OKF와 다른 접근 방식을 나란히 놓은 것 |
| Playbook | 순서대로 따라 할 단계 |
| Reference | 찾아볼 사실(용어, 키, 설정) |
| Policy | 이 번들이 따르는 규칙 |

검사 도구는 설정에서 목록을 읽습니다.

```json
{
  "types": ["Overview", "Concept", "Practice", "Pitfall", "Comparison", "Playbook", "Reference", "Policy"]
}
```

페이지가 목록 밖의 타입을 쓰면, 메시지에 어휘 전체와 새 타입을 넣을 위치가 들어 있어서, 쓰는 사람이 찾아보지 않고도 기존 타입을 고르거나 새로 추가할 수 있습니다.

```text
practices/retry-budgets.md: type `Best Practice` is not in the vocabulary (Overview, Concept, Practice, Pitfall, Comparison, Playbook, Reference, Policy). To add a type, add it to "types" in okf-types.json
```

타입을 추가하는 것은 세 곳을 건드리는 하나의 변경입니다. 표, 작성 규칙의 한 줄, 그 타입에 의존하는 검사입니다. 나누어 하면 규칙이 검사 도구가 거부하는 타입을 설명하거나, 검사 도구가 아무도 설명하지 않은 타입을 받아들이게 됩니다.

타입은 쓰이지 않게 되기도 합니다. 설계 페이지 한 묶음이 다른 도구로 옮겨 갔을 때, 남은 페이지가 계속 통과하도록 그 타입들은 표에 남겼고, 작성 규칙에는 새 페이지에는 쓰지 않는다고 표시했습니다.

## 번들마다 어휘 하나

나중에 자체의 고정된 타입 이름(`Requirement`, `Detailed Design` 등)을 가지고 문서 식별자와 대조해 검사하는 추적성 도구를 들여왔습니다. 그 도구의 어휘와 우리 어휘가 하나의 번들 안에서 충돌할 것으로 예상했으므로, 그 도구의 문서는 자체 검사 도구가 있는 별도의 번들에 두었습니다. 번들마다 어휘 하나와 그것을 강제하는 도구 하나가 있습니다. 페이지가 두 목록을 동시에 만족해야 하는 일은 없습니다.

## 드는 비용과, 하지 말아야 할 때

비용은 가장자리의 마찰입니다. 새로운 종류의 페이지는 병합하기 전에 짧은 결정과 세 곳의 변경이 필요합니다. 이 마찰이 목적입니다. "이것은 새로운 종류인가, 이름만 다른 Playbook인가?"라는 질문을 던지게 하기 때문입니다.

제한은 생산자 쪽에만 두십시오. 다른 사람의 번들을 읽는 도구는 본 적 없는 타입도 받아들여야 합니다(OKF v0.3 §4.1, §11).

작성자가 한 명인 작은 번들에는 검사가 필요 없을 수 있습니다. 작성자가 늘수록, 그리고 `type`으로 거르는 에이전트 같은 독자가 있을수록 가치가 커집니다.

## 근거

`reasoned`입니다. 대부분의 페이지가 생기기 전에 표를 정했고, 그 뒤로 계속 강제해 왔습니다. 표 없이 번들을 운영해서 타입이 얼마나 흩어지는지 비교해 보지는 않았고, 거부된 페이지의 수도 세지 않았습니다. 추적성 도구를 별도의 번들에 두기로 한 결정은 `anticipated`였습니다. 충돌의 대가를 치른 것이 아니라 충돌을 피했습니다.
