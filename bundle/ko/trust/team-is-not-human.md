---
type: Practice
title: 팀 행위자의 확인은 사람의 검토로 치지 않으니, 행위자 이름부터 정하세요
description: OKF에서는 사람 행위자만 페이지를 human-reviewed로 올릴 수 있고, 팀 행위자는 machine-confirmed까지만 올라갑니다. 일상 작업에는 팀 행위자 하나로 서명하고, 사람 행위자는 그 사람이 그 페이지를 확인했을 때만 씁니다. 행위자 이름은 첫 페이지를 쓰기 전에 정했습니다.
tags: [trust, actors, review]
x-okfbp-nav-title: "팀은 사람이 아님"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/team-is-not-human.md
x-okfbp-source-sha256: "a2eac89e543a7c7c6461b7b80ceb87a170a5ab522d02fdd9130be3da7d727b1e"
---

# 팀 행위자의 확인은 사람의 검토로 치지 않으니, 행위자 이름부터 정하세요

페이지의 trust tier가 어디까지 올라갈 수 있는지는 `generated`와 `verified`에 누가 서명하느냐로 정해집니다. `team:` 행위자는 사람을 가리키지 않으므로 페이지를 human-reviewed로 올릴 수 없습니다. 행위자 이름은 첫 페이지에 쓰기 전에 신중하게 정하세요.

## 명세의 내용

[명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)는 행위자를 에이전트라면 `<producer>/<version>`, 그 밖에는 `<scheme>:<id>`로 정의합니다. 정의된 스킴은 `human:`, `team:`, `process:`이며, 소비자는 그 밖의 스킴을 모두 사람이 아닌 것으로 취급해야 합니다. 사람이 쓰거나 확인한 콘텐츠에는 `human:`을 써야 합니다(OKF v0.3 §7).

trust tier는 저장하지 않고 계산합니다. `verified` 이벤트는 `at`이 `generated.at`보다 이르지 않거나 `generated`가 없을 때 유효합니다. 소비자는 유효한 이벤트만으로 tier를 계산해야 합니다(OKF v0.3 §5.3).

| 유효한 `verified` 이벤트 | Tier |
|---|---|
| 없음 | unverified |
| `human:`이 아닌 행위자만 있음 | machine-confirmed |
| `human:<id>`가 하나 이상 | human-reviewed |

![`team:` 행위자는 페이지를 machine-confirmed까지 올릴 수 있지만 human-reviewed로는 올릴 수 없습니다.](team-is-not-human.svg)

따라서 `team:`은 정의상 machine-confirmed보다 위로 올라가지 않습니다(OKF v0.3 §7). 명세는 trust tier가 접근 제어가 아니라 참고용 신호라고도 밝힙니다(OKF v0.3 §5.3).

## 대응

다음 세 가지를 정해, 첫 스탬프를 찍기 전에 적어 두었습니다.

**일상 작업에는 팀 행위자 하나**. 도구가 기록하는 `generated.by`와 `verified.by`에는, 작업을 사람이 했든 코딩 에이전트가 했든 같은 행위자 하나를 씁니다.

```yaml
generated: { by: "team:acme", at: "<time>" }
verified:
  - { by: "team:acme", at: "<time>" }
```

이 필드에는 에이전트의 제품 이름이나 사람 이름을 쓰지 않습니다. 이 규칙대로라면 프로세스만 확인한 페이지는 machine-confirmed에서 더 올라가지 못하는데, 이는 감수하기로 했습니다. 그러면 tier에는 실제로 보증할 수 있는 내용만 드러납니다. 프로세스는 페이지를 확인했지만, 특정한 사람은 확인하지 않았다는 것입니다.

집계해 보니 실제 운영이 규칙과 다 맞지는 않았습니다. 규칙이 적용되는 번들의 페이지 약 3,100개 중 약 2,500개에 `generated.by`가 있습니다. 그중 88%는 팀 행위자를 적었습니다. 네 번들에 있는 약 260개(10%)는 대신 에이전트 제품 이름과 버전을 적었고, 약 30개(1%)는 `human:` 행위자를 적었습니다. 또 팀 행위자로 `verified` 이벤트를 쓴 적이 한 번도 없었으므로, machine-confirmed인 페이지는 없었습니다. human-reviewed인 9개를 빼면 모든 페이지가 unverified였습니다.

**사람 행위자는 실제 검토에만**. `human:<id>`는 그 사람이 바로 그 페이지를 검토하고, 대화에서 페이지를 지목해 검토했다고 말했을 때만 씁니다. "지난번에 봤을 때 괜찮았다"나 "누군가 읽었을 것이다"는 검토로 치지 않습니다. 추적성 도구의 검증 명령은 넘겨받은 행위자를 그대로 기록하므로, 누구든 `human:`으로 실행해도 성공합니다. 이 규칙은 도구가 아니라 팀의 규율로 지킵니다. 처음 기록한 사람의 검토도 이런 것이었습니다. 한 사람이 요구와 요구사항 한 묶음을 읽고 검토했다고 밝혔습니다.

**사람에게는 개인 이름이 아니라 역할 이름을**. 사람 이름 대신 `human:docs-lead` 같은 ID를 씁니다. 에이전트의 제품 이름과 마찬가지로, 사람의 개인 이름도 frontmatter에 넣지 않습니다.

## 비용과 적용하지 말아야 할 경우

- 모든 페이지가 machine-confirmed이면, tier만 보고는 사람이 본 페이지와 프로세스가 본 페이지를 구분할 수 없습니다. 독자에게 이 구분이 필요하다면 사람에게 `human:` ID를 쓰고, frontmatter에 이름이 드러나는 것을 감수해야 합니다.
- 스스로 적는 `human:`은 규칙을 지키는 습관만큼만 믿을 수 있습니다. 더 확실해야 하는 프로젝트라면 `human:` 이벤트를 그 이벤트를 기록한 커밋의 작성자와 대조할 수 있습니다. 추적성 도구에는 이 대조를 켜는 검사가 있지만, 처음부터 쓰기에는 부담이 커서 기본값은 꺼 두었습니다.
- 행위자 이름을 나중에 바꾸면 그 이름이 들어간 페이지를 모두 고쳐야 합니다. 확장 접두사를 한 번 바꾸었을 때 모든 페이지와 검사 도구를 고쳐야 했습니다. [확장 접두사를 바꾸려면 모든 페이지와 모든 도구를 고쳐 써야 합니다](../extensions/choose-your-prefix-early.md)를 참고하세요. 행위자도 마찬가지입니다.

명세와 함께 배포되는 공식 생성 스킬도 같은 기준을 따릅니다. 에이전트는 자기가 만든 콘텐츠에 `verified`를 추가해서는 안 되고, `human:<id>`는 그 사람이 콘텐츠를 확인하고 ID를 알려 주었을 때만 써야 합니다.

## 근거

근거 수준은 `measured`(측정)입니다. tier 규칙은 명세에서 가져왔고(OKF v0.3 §5.3, §7), 도구가 그 규칙을 따르는지 확인했습니다. 행위자마다 페이지를 하나씩 두고 각 페이지에 유효한 `verified` 이벤트를 하나씩 단 작은 번들을 만들어, 명세와 함께 배포되는 소비자 스크립트를 한 번 실행했습니다. 사람이 아닌 행위자 6개는 모두 machine-confirmed가 되었습니다. `team:acme`, `team:docs-lead`, `process:ci`, 에이전트 `<producer>/<version>`, 정의되지 않은 스킴 `org:acme`, 대문자로 시작하는 `Human:alex`입니다. `human:` 행위자 2개는 모두 human-reviewed가 되었습니다. 오래된 `human:` 이벤트와 유효한 `team:` 이벤트가 함께 있는 페이지도 machine-confirmed에서 멈췄습니다. 명세의 유효성 검사 도구는 잘못 쓴 것을 포함해 9개 페이지 어디의 행위자에도 경고를 내지 않았습니다. 형식만 검사하기 때문입니다. 추적성 도구는 이 도구로 기록한 사람이 아닌 행위자 4개를 모두 machine-confirmed로 계산했고, 그 페이지를 사람의 검토를 기다리는 페이지로 계속 나열했습니다. 행위자를 어떻게 정할지는 측정이 아니라 결정입니다.

"대응"의 수치는 번들의 현재 상태에서 한 번 측정했습니다. 모든 `generated.by`와 `verified` 항목을 읽고, 명세와 함께 배포되는 소비자 스크립트로 페이지마다 tier를 계산했습니다. 별도 리포지토리에서 자체 관례로 관리하는 도구 자체 문서는 이 수치에 들어 있지 않습니다. 그쪽에서는 도구가 `generated.by`에 에이전트 제품 이름을 적으며, 페이지 약 650개 중 15개가 human-reviewed이고 machine-confirmed는 하나도 없습니다. 그 수치는 규칙이 얼마나 지켜졌는지를 보여 줍니다. 핵심 주장은 위의 도구 실행으로 검증했습니다. 경우마다 합성한 번들에서 한 번씩 실행했습니다.
