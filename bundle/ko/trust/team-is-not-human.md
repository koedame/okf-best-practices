---
type: Practice
title: 팀 행위자는 사람의 검토가 될 수 없으니 행위자 이름을 먼저 정하세요
description: OKF에서는 사람 행위자만 페이지를 human-reviewed로 만들 수 있고, 팀 행위자는 machine-confirmed에서 멈춥니다. 우리는 일상 작업에 팀 행위자 하나로 서명하고, 사람 행위자는 그 사람이 그 페이지를 확인했을 때만 쓰며, 첫 페이지를 쓰기 전에 이름을 정했습니다.
tags: [trust, actors, review]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/team-is-not-human.md
x-okfbp-source-sha256: "52b784ad687db8026e3e0b0cf15348b8596210ed9139a4cd6bbb1d8253e9c7f6"
---

# 팀 행위자는 사람의 검토가 될 수 없으니 행위자 이름을 먼저 정하세요

페이지의 trust tier가 어디까지 올라갈 수 있는지는 `generated`와 `verified`에 누가 서명하느냐로 정해집니다. `team:` 행위자는 사람을 가리키지 않으므로 페이지를 human-reviewed로 만들 수 없습니다. 행위자 이름은 첫 페이지에 들어가기 전에 신중하게 정하세요.

## 명세의 내용

[명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)는 행위자를 에이전트라면 `<producer>/<version>`, 그 밖에는 `<scheme>:<id>`로 정의합니다. 정의된 스킴은 `human:`, `team:`, `process:`이며, 소비자는 그 밖의 스킴을 모두 사람이 아닌 것으로 취급해야 합니다. 사람이 쓰거나 확인한 콘텐츠에는 `human:`을 써야 합니다(OKF v0.3 §7).

trust tier는 저장하지 않고 계산합니다. `verified` 이벤트는 `at`이 `generated.at`보다 이르지 않거나 `generated`가 없을 때 유효합니다. 소비자는 유효한 이벤트만으로 tier를 계산해야 합니다(OKF v0.3 §5.3).

| 유효한 `verified` 이벤트 | Tier |
|---|---|
| 없음 | unverified |
| `human:`이 아닌 행위자만 있음 | machine-confirmed |
| `human:<id>`가 하나 이상 | human-reviewed |

![`team:` 행위자는 페이지를 machine-confirmed까지 올릴 수 있지만 human-reviewed로는 올릴 수 없습니다.](team-is-not-human.svg)

따라서 `team:`은 정의상 machine-confirmed에서 멈춥니다(OKF v0.3 §7). 명세는 trust tier가 접근 제어가 아니라 참고용 신호라고도 밝힙니다(OKF v0.3 §5.3).

## 우리가 한 일

세 가지를 정하고, 어떤 페이지에든 스탬프를 찍기 전에 적어 두었습니다.

**일상 작업에는 팀 행위자 하나.** 우리 도구가 기록하는 `generated.by`와 `verified.by`에는 작업을 사람이 했든 코딩 에이전트가 했든 모두 같은 행위자 하나를 씁니다.

```yaml
generated: { by: "team:acme", at: "<time>" }
verified:
  - { by: "team:acme", at: "<time>" }
```

이 필드에는 에이전트의 제품 이름이나 사람 이름을 쓰지 않습니다. 그 결과 우리 문서 전체는 최대 machine-confirmed에 머물며, 우리는 이를 받아들입니다. tier는 우리가 보증할 수 있는 것을 말합니다. 프로세스가 페이지를 확인했고, 이름이 있는 사람은 확인하지 않았다는 것입니다.

**사람 행위자는 실제 검토에만.** `human:<id>`는 그 사람이 그 특정 페이지를 검토하고 대화에서 그 페이지를 지목해 검토했다고 말했을 때만 씁니다. "지난번에 괜찮아 보였다"나 "누군가 읽었을 것이다"는 인정하지 않습니다. 추적성 도구의 검증 명령은 주어진 행위자를 그대로 기록하므로, 누구든 `human:`으로 실행하면 성공합니다. 이 규칙은 도구가 아니라 규율로 지킵니다. 우리가 처음 기록한 사람의 검토가 바로 그런 것이었습니다. 사람이 요구와 요구사항 한 묶음을 읽고 검토했다고 선언한 것입니다.

**사람에게는 개인 이름이 아니라 역할 이름을.** 사람 이름 대신 `human:docs-lead` 같은 ID를 씁니다. 개인 이름은 에이전트와 마찬가지로 사람도 frontmatter에 넣지 않습니다.

## 비용과 하지 말아야 할 때

- 모든 페이지가 machine-confirmed이면 tier는 사람이 본 페이지와 프로세스가 본 페이지를 구분하지 못합니다. 독자에게 그 구분이 필요하다면 사람에게는 `human:` ID를 쓰되, frontmatter에 이름이 나타나는 것을 받아들여야 합니다.
- 스스로 보고하는 `human:`은 그 뒤에 있는 습관만큼만 믿을 수 있습니다. 그 이상이 필요한 프로젝트는 `human:` 이벤트를, 그 이벤트를 기록한 커밋의 작성자와 대조할 수 있습니다. 우리 추적성 도구는 이를 선택적으로 켜는 검사로 제공하지만, 처음 도입하기에는 부담이 커서 기본으로는 꺼 두었습니다.
- 행위자 이름을 나중에 바꾸면 그 이름을 가진 모든 페이지를 고쳐 써야 합니다. 우리는 확장 접두사를 한 번 바꾸었고 모든 페이지와 검사 도구를 건드렸습니다. [확장 접두사를 바꾸려면 모든 페이지와 모든 도구를 고쳐 써야 합니다](../extensions/choose-your-prefix-early.md)를 참고하세요. 행위자도 마찬가지입니다.

명세와 함께 제공되는 공식 생성 스킬도 같은 선을 따릅니다. 에이전트는 자기가 만든 콘텐츠에 `verified`를 추가해서는 안 되고, `human:<id>`는 그 사람이 콘텐츠를 확인하고 ID를 알려 주었을 때만 써야 합니다.

## 근거

`reasoned` 단계입니다. tier 규칙은 명세의 것입니다(OKF v0.3 §5.3, §7). 우리의 행위자 선택은 측정이 아니라 결정입니다. 결과 하나는 관찰한 것입니다. 우리 문서 번들은 최대 machine-confirmed로 나타납니다.
