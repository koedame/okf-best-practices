---
type: Practice
title: draft, stable, deprecated만 쓰고 엄격한 규칙은 stable에만 적용하세요
description: OKF는 세 가지 외의 status 값을 현재 유효하지 않은 것으로 취급하므로, 값을 임의로 만들어 쓰면 페이지가 현재 지식에서 소리 없이 빠집니다. 세 값만 쓰고, 아직 결정되지 않은 제안은 확장 키로 표시합니다. draft 페이지는 규칙을 어겨도 경고만 하고, 사람이 검토해 stable이 되면 그 경고를 오류로 바꿉니다.
tags: [trust, lifecycle, status]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/three-status-values.md
x-okfbp-source-sha256: "f6d1c7832a4e29b6865bee1236cf1f9731b1f75b7f36b38e76a2caf8dfda718b"
---

# draft, stable, deprecated만 쓰고 엄격한 규칙은 stable에만 적용하세요

OKF의 `status` 값은 세 가지이며, 그 밖의 값을 쓰면 소비자가 현재 유효하다고 보는 페이지에서 빠집니다. 세 가지만 쓰세요. 다른 상태는 확장 키에 두고, 작업 중인 페이지는 `draft`로 너그럽게 다루되 `stable` 페이지에는 모든 규칙을 적용하세요.

## 명세의 내용

[명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)는 `status`를 `draft`, `stable`, `deprecated` 중 하나로 정의하고, `status`가 없으면 `stable`로 봅니다. 알 수 없는 값은 stable로 보지 않으므로, 소비자가 현재 지식만 골라낼 때 그 페이지는 빠집니다. `superseded_by`는 경로 하나이며 상태가 `deprecated`일 때만 의미가 있습니다. 개념을 옮기거나 지울 때는 옛 경로에 짧은 deprecated 개념을 남기는 것을 권장합니다(OKF v0.3 §5.4). 명세는 v0.3에서 명확히 한 사항으로 "unknown `status` is not stable"을 들고 있습니다(OKF v0.3 §13.2).

따라서 `status: proposed`나 `status: in-review`를 만든 팀은 상태를 하나 늘린 것이 아니라, 현재 지식만 골라내는 모든 소비자에게서 그 페이지를 숨긴 것입니다.

## 대응

**세 가지 값만**. 추적성 문서에는 네 번째 값을 쓰지 않습니다. 아직 결정되지 않은 제안에는 네 번째 값 대신 확장 키를 둡니다.

```yaml
---
type: Requirement
title: Retry failed jobs at most five times
description: A job that fails five times is moved to the dead-letter queue and reported.
status: draft
x-acme-awaiting-review: true
---
```

모든 OKF 소비자에게 이 페이지는 그대로 draft로 보이고, 직접 만든 도구는 확장 키로 제안을 찾아낼 수 있습니다.

**draft에는 관대하게, stable에는 엄격하게**. 추적성 도구는 문서마다 프로젝트의 규칙(필수 절, 업스트림 문서로 가는 링크, 테스트 커버리지)을 지키는지 검사합니다. `draft` 문서에서는 오류 수준의 규칙을 어겨도 경고로 처리하므로, 목록에는 나오지만 빌드는 멈추지 않습니다. 사람이 문서를 검토하고 그 검토를 기록하면 도구가 문서를 `stable`로 바꾸고, 그때부터 같은 위반은 오류가 됩니다.

| 상태 | 규칙 위반 | 누가 바꾸는가 |
|---|---|---|
| `draft` | 경고. 목록에 나오고 빌드는 계속됨 | 에이전트와 사람이 이 상태로 씀 |
| `stable` | 오류. 빌드 실패 | 사람이 검토를 기록하면 바뀜 |
| `deprecated` | 커버리지와 규칙에서 제외. 이 문서로 가는 링크는 보고됨 | 문서를 교체하는 사람 누구나. 한 페이지로 대체하면 `superseded_by`도 씀 |

**검토 전에 검토자에게 알리세요**. 검토를 마치면 빌드를 실패시키는 조건이 달라집니다. 누군가에게 문서 검토를 부탁할 때는 먼저 "이 문서를 검토하면, 빠진 부분이 있을 때 빌드가 실패하기 시작합니다"라고 알립니다. 이를 모르는 검토자가 페이지를 승인하면, 모두가 쓰는 main 브랜치가 빨갛게 될 수 있습니다.

**관대하게 시작하고 나중에 조입니다**. 도구를 도입할 때 만든 추적성 문서는 모두 검토 전이었으므로, 사람이 검토하기 전까지는 어느 문서도 빌드를 멈추지 않았습니다. 도구에서는 가벼운 규칙 프로필로 시작해 나중에 엄격하게 바꿀 수도 있습니다.

**삭제하지 말고 deprecated로 표시하세요**. 교체된 문서는 `status: deprecated`로 바꾸어 그 자리에 둡니다. 커버리지와 규칙 검사는 이 문서를 건너뛰고, 이 문서로 가는 링크는 후속 문서로 옮길 수 있게 보고되며, 이력은 계속 읽을 수 있습니다. 후속 페이지를 가리키는 방법은 [superseded_by는 리포지토리가 아니라 페이지 기준 상대 경로로 쓰세요](../links/superseded-by-needs-bundle-paths.md)를 참고하세요.

## 비용과 적용하지 말아야 할 경우

- 세 가지 값으로는 "검토 중", "법무 승인됨", "차단됨"을 표현할 수 없습니다. 이런 상태는 일반적인 OKF 소비자가 무시하는 확장 키에 둡니다.
- draft 페이지에는 아무도 읽지 않는 경고가 쌓일 수 있습니다. 엄격한 규칙은 검토를 거쳐야 적용되므로, 아무도 검토하지 않는 번들은 언제까지나 관대한 상태로 남습니다.
- `status`가 없으면 `stable`이므로(OKF v0.3 §5.4), `status` 없이 쓴 페이지에는 처음부터 모든 규칙이 적용됩니다. 도구로 페이지를 생성한다면 `status: draft`를 명시하게 하세요.

페이지에 규칙 검사를 돌리지 않는다면 draft와 stable의 엄격함 차이는 신경 쓰지 않아도 됩니다. 그래도 첫 번째 규칙은 지켜야 합니다. status 값을 새로 만들지 마세요.

## 근거

근거 수준은 `reasoned`(추론)입니다. 명세의 `status` 정의(OKF v0.3 §5.4)를 바탕으로 정한 설계 규칙입니다. 임의의 status 값이 소비자에게 어떤 영향을 주는지는 측정하지 않았습니다. 명세에 결과가 적혀 있으므로 그런 값을 쓰지 않았을 뿐입니다.
