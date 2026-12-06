---
type: Practice
title: 타입 어휘를 작은 표 하나로 정합니다
description: 명세는 type 값을 등록해 관리하지 않으므로, 목록을 직접 정하지 않으면 번들 안에 뜻이 비슷한 타입이 늘어납니다. 허용하는 타입은 표 하나에 두고, 그 밖의 타입은 거부하되 메시지에 표를 함께 보여 주세요. 표, 작성 규칙, 검사는 같은 변경에서 함께 바꾸세요.
tags: [frontmatter, type, checks]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/fix-the-type-vocabulary.md
x-okfbp-source-sha256: "b2f93a68ac83adc6ade0ceb7044ea80caabafa475ce20d2e4a2000b8db3fdbcf"
---

# 타입 어휘를 작은 표 하나로 정합니다

`type`에는 어떤 문자열이든 쓸 수 있으므로, `Playbook`, `Runbook`, `How-to`가 세 디렉터리에서 같은 뜻으로 쓰이더라도 번들 밖에서는 이를 막아 주지 않습니다. 여기서는 허용하는 타입을 열두 개 정도의 항목으로 된 표 하나에 두고, 그 밖의 타입은 검사에서 거부합니다. 이 규칙은 직접 정해 강제하는 것이며, 측정에서 나온 것이 아닙니다.

## 명세가 정하지 않은 것

[명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)에서 `type`은 `Metric`, `Playbook`, `Reference` 같은 짧은 문자열입니다. "OKF does not register type values centrally. Consumers MUST accept unknown types"(OKF는 type 값을 중앙에서 등록하지 않습니다. 소비자는 알 수 없는 타입을 받아들여야 합니다) (OKF v0.3 §4.1). 여러 조직 사이에서 주고받는 형식이라면 옳은 선택입니다. 처음 보는 타입이라는 이유로 번들을 거부해서는 안 되기 때문입니다. 다만 그만큼, 어휘를 정할 수 있는 곳은 생산자 쪽, 즉 직접 만드는 번들뿐입니다.

## 대응

허용하는 타입은 설정 표 하나에 있습니다. 번들의 작성 규칙에도 같은 목록이 있고, 각 타입을 언제 쓰는지 한 줄씩 적혀 있습니다. 직접 만든 검사 도구가 표를 읽어, `type`이 표에 없는 페이지를 거부합니다.

다음은 이 가이드에서 쓰는 어휘입니다. 복사해서 상황에 맞게 고쳐 쓸 수 있습니다.

| type | 쓰는 곳 |
|---|---|
| Overview | 한 절이나 번들이 무엇인지 설명하는 진입점 |
| Concept | 형식의 아이디어나 구성 요소에 대한 설명 |
| Practice | 해야 할 일과, 효과가 있다고 판단한 근거 |
| Pitfall | 잘못된 일과 그에 대한 대응 |
| Comparison | OKF와 다른 접근 방식의 비교 |
| Playbook | 순서대로 따라 할 단계 |
| Reference | 찾아볼 사실(용어, 키, 설정) |
| Policy | 이 번들이 따르는 규칙 |

검사 도구는 설정에서 목록을 읽습니다.

```json
{
  "types": ["Overview", "Concept", "Practice", "Pitfall", "Comparison", "Playbook", "Reference", "Policy"]
}
```

페이지가 목록에 없는 타입을 쓰면, 메시지가 어휘 전체와 새 타입을 추가할 위치를 함께 보여 줍니다. 그래서 작성자는 따로 찾아보지 않고도 기존 타입을 고르거나 새 타입을 추가할 수 있습니다.

```text
practices/retry-budgets.md: type `Best Practice` is not in the vocabulary (Overview, Concept, Practice, Pitfall, Comparison, Playbook, Reference, Policy). To add a type, add it to "types" in okf-types.json
```

타입 추가는 세 곳을 함께 고치는 하나의 변경입니다. 표, 작성 규칙의 해당 줄, 그 타입에 의존하는 검사입니다. 따로따로 고치면, 검사 도구가 거부하는 타입을 규칙이 설명하거나, 아무도 설명하지 않은 타입을 검사 도구가 받아들이게 됩니다.

더는 쓰지 않게 되는 타입도 있습니다. 설계 페이지 한 묶음을 다른 도구로 옮겼을 때는, 남은 페이지가 계속 검사를 통과하도록 그 타입들을 표에 남겨 두고, 작성 규칙에는 새 페이지에 쓰지 않는다고 표시했습니다.

## 번들마다 어휘 하나

나중에 추적성 도구를 도입했습니다. 이 도구는 고정된 타입 이름(`Requirement`, `Detailed Design` 등)을 쓰고, 이를 문서 식별자와 대조해 검사합니다. 한 번들 안에서는 이 도구의 어휘와 기존 어휘가 충돌할 것으로 예상했으므로, 이 도구의 문서는 자체 검사 도구가 있는 별도의 번들에 두었습니다. 번들마다 어휘가 하나이고, 그 어휘를 강제하는 도구도 하나입니다. 한 페이지가 두 목록을 동시에 만족해야 하는 일은 없습니다.

## 비용과 적용하지 말아야 할 경우

비용은 새로운 종류의 페이지를 들일 때 생기는 마찰입니다. 새로운 종류의 페이지를 병합하려면 먼저 짧게 결정을 내리고 세 곳을 고쳐야 합니다. 이 마찰은 의도한 것입니다. "이것은 새로운 종류인가, 이름만 다른 Playbook인가?"를 따져 보게 하기 때문입니다.

제한은 생산자 쪽에만 두세요. 다른 사람의 번들을 읽는 도구는 본 적 없는 타입도 받아들여야 합니다(OKF v0.3 §4.1, §11).

작성자가 한 명인 작은 번들에는 검사가 필요 없을 수 있습니다. 작성자가 많을수록, 그리고 `type`으로 페이지를 거르는 에이전트 같은 독자가 있을수록 검사의 가치가 커집니다.

## 근거

근거 수준은 `reasoned`(추론)입니다. 대부분의 페이지를 만들기 전에 표를 정했고, 그 뒤로 계속 강제해 왔습니다. 표 없이 번들을 운영해 타입이 얼마나 흩어지는지 비교하지는 않았고, 거부된 페이지의 수도 집계하지 않았습니다. 추적성 도구를 별도의 번들에 두기로 한 결정의 근거 수준은 `anticipated`(예측)입니다. 충돌로 손실을 본 것이 아니라, 충돌을 미리 피했습니다.
