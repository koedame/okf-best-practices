---
type: Practice
title: type만이 아니라 title과 description도 필수로 합니다
description: 명세가 요구하는 것은 type뿐이지만 인덱스 줄은 title과 description으로 만들어집니다. 자신의 번들에서는 세 키를 모두 필수로 하고, 키가 없는 페이지는 실패하는 방식마다 다른 메시지와 함께 거부하십시오.
tags: [frontmatter, index, checks]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/require-three-keys.md
x-okfbp-source-sha256: "a8fb83679b6c9866a8cdc60da492e8dd7c35254e0244488f569c2848a972060a"
---

# type만이 아니라 title과 description도 필수로 합니다

[명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)가 요구하는 frontmatter 키는 `type` 하나입니다. 우리는 `type`, `title`, `description` 세 개를 요구합니다. 우리가 읽고 싶었던 인덱스가 제목과 설명으로 이루어져 있기 때문입니다. 이것은 우리가 선택해서 강제하는 규칙이며 측정한 것이 아닙니다.

## 명세가 요구하는 것

명세는 `type`만으로 충분하다고 분명히 말합니다. "`type` is the only key that is always required. A concept that has only `type` is fully conformant"(`type`은 항상 필수인 유일한 키입니다. `type`만 있는 개념도 완전히 적합합니다) (OKF v0.3 §4.1). `title`, `description`, `resource`, `tags`는 선택 사항입니다(OKF v0.3 §4.1).

같은 명세는 인덱스를 `* [Title](url) - description` 형식의 줄 목록으로 설명하고, 각 항목에 개념의 `description`을 포함하는 것이 좋다고(SHOULD) 말합니다(OKF v0.3 §8). 그러니 명세가 권하는 인덱스에는 명세가 요구하지 않는 키 두 개가 필요합니다. 페이지에 `description`이 없으면 인덱스 줄을 쓰는 사람이 설명을 지어내야 하는데, 지어낸 줄은 읽는 사람을 오도하기 쉬운 종류의 줄입니다.

이 세 키를 고른 데는 v0.1에서 v0.3까지의 호환성이 손상되는 변경이 이 키들을 건드리지 않았다는 점도 있습니다. 그 변경은 타임스탬프, 인용, 경로 해석, trust tier에 대한 것이었습니다(OKF v0.3 §13.1, Appendix B.1).

## 우리가 한 일

우리 번들의 모든 개념에는 이만큼의 frontmatter가 있습니다. `tags`는 선택 사항으로 둡니다.

![명세가 요구하는 것은 type뿐이고, title과 description은 인덱스의 각 줄을 만드는 재료입니다.](require-three-keys.svg)

```markdown
---
type: Playbook
title: Rotate the signing key
description: Replace the signing key every 90 days and keep the old key valid for seven days so running clients can switch.
tags: [security, keys]
---
```

직접 만든 검사 도구는 규칙을 어기는 페이지를 거부합니다. 페이지가 실패하는 방식마다 고치는 방법이 다르므로 방식을 구분합니다.

```text
how-to/rotate-keys.md: no frontmatter. Add type, title and description between --- lines at the top. type is one of: Overview, Concept, Playbook, Reference, Policy
how-to/restore-backup.md: frontmatter has no type. Add a type line; type is one of: Overview, Concept, Playbook, Reference, Policy
how-to/old-notes.md: frontmatter is not a YAML mapping (line 3: mapping values are not allowed here)
how-to/purge-cache.md: frontmatter is missing description
```

frontmatter가 없는 페이지에는 블록 전체가 필요합니다. frontmatter는 있지만 `type`이 없는 페이지에는 한 줄이 필요합니다. YAML이 파싱되지 않는 페이지는 무엇보다 먼저 구문을 고쳐야 하며, 명세는 frontmatter가 YAML 1.2 매핑으로 파싱될 것을 요구합니다(OKF v0.3 §4). 하나의 일반적인 "frontmatter가 잘못되었습니다"라는 메시지는 쓰는 사람이 엉뚱한 곳을 찾게 만듭니다. 검사 도구의 테스트 이름은 이 경우들에서 따왔으므로 테스트가 규칙의 명세 역할을 겸합니다. [테스트 이름이 곧 명세](../checks/test-names-as-specification.md)를 참고하십시오.

일부 Markdown 파일은 개념이 아니며 그대로 두어야 합니다. `README.md`나 에이전트용 지침 파일이 그렇습니다. 명세는 이런 파일이 `type` 없이 번들 안에 있는 것을 허용합니다(OKF v0.3 §3.2). 이 파일들은 각각의 이유와 함께 제외 표에 올려서, 검사 도구가 우연이 아니라 의도적으로 건너뛰게 합니다. [제외에는 이유가 필요합니다](../adopt/exclusions-need-reasons.md)를 참고하십시오.

## 드는 비용과, 하지 말아야 할 때

주된 비용은 설명입니다. 모든 페이지에 누군가 읽은 뒤에 쓴 문장이 필요하고, 기존 페이지 약 360개를 옮길 때 우리는 그 문장을 페이지 하나씩 썼습니다. [설명은 페이지를 읽고 쓰기](write-descriptions-by-reading.md)를 참고하십시오.

이는 생산자의 규칙입니다. 여러분이 쓰는 번들에 적용하십시오. 여러분이 읽는 번들에는 적용하지 마십시오. 소비자는 선택 키가 없다는 이유로 개념을 거부해서는 안 됩니다(OKF v0.3 §11). 도구가 다른 사람의 번들을 읽는다면, `title`이 없을 때는 파일 이름으로, `description`이 없을 때는 빈 설명으로 대체하십시오.

인덱스를 읽는 사람이 없거나, 제목과 요약을 이미 가진 원본에서 생성기가 페이지와 메타데이터를 함께 써 낸다면 이 규칙은 건너뛰십시오. 두 경우 모두 추가한 키가 독자를 늘리지 못하고 일만 늘립니다.

## 근거

`reasoned`입니다. 명세의 인덱스 형식(OKF v0.3 §8)에서 규칙을 도출했고 검사로 강제했습니다. 설명을 필수로 한 것이 사람이나 에이전트가 페이지를 찾는 속도를 바꾸었는지는 측정하지 않았습니다. 관련된 시험에서, 페이지를 OKF 형태로 만들어도 LLM 에이전트가 맞게 답한 질문의 수는 바뀌지 않았습니다. [구조는 정확도를 높이지 못했습니다](../agents/structure-did-not-raise-accuracy.md)를 참고하십시오. 이 규칙이 우리에게 준 것은, 모든 페이지가 그 페이지를 설명하는 문장과 함께 나오는 인덱스입니다.
