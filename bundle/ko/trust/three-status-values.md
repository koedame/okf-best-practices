---
type: Practice
title: draft, stable, deprecated만 쓰고 엄격한 규칙은 stable에만 적용하세요
description: OKF는 세 가지 이외의 status 값을 현재 상태가 아닌 것으로 취급하므로, 임의의 값을 쓰면 페이지가 현재 지식에서 조용히 빠집니다. 우리는 세 값을 유지하고, 결정되지 않은 제안은 확장 키로 표시하며, draft 페이지는 규칙을 어겨도 경고만 하고, 사람이 검토해 stable이 되면 그 경고를 오류로 바꿉니다.
tags: [trust, lifecycle, status]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/three-status-values.md
x-okfbp-source-sha256: "f6d1c7832a4e29b6865bee1236cf1f9731b1f75b7f36b38e76a2caf8dfda718b"
---

# draft, stable, deprecated만 쓰고 엄격한 규칙은 stable에만 적용하세요

OKF에서 `status`는 값이 세 가지이며, 그 밖의 값을 쓰면 소비자가 현재 유효하다고 취급하는 범위에서 페이지가 사라집니다. 세 가지만 지키세요. 다른 상태는 확장 키에 두고, `draft`로 작업 중인 상태를 허용하면서 `stable` 페이지에는 모든 규칙을 적용하세요.

## 명세의 내용

[명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)는 `status`를 `draft`, `stable`, `deprecated` 중 하나로 정의하고, `status`가 없으면 `stable`로 봅니다. 알 수 없는 값은 stable이 아닙니다. 소비자는 현재 지식으로 좁힐 때 그 페이지를 제외합니다. `superseded_by`는 경로 하나이며 상태가 `deprecated`일 때만 의미가 있습니다. 개념을 옮기거나 지울 때는 옛 경로에 짧은 deprecated 개념을 남기는 것을 권장합니다(OKF v0.3 §5.4). 명세는 v0.3의 명확화 항목에 "unknown `status` is not stable"을 나열합니다(OKF v0.3 §13.2).

따라서 `status: proposed`나 `status: in-review`를 만든 팀은 상태를 추가한 것이 아닙니다. 현재 지식을 걸러 내는 모든 소비자에게서 그 페이지를 숨긴 것입니다.

## 우리가 한 일

**세 가지 값만.** 우리의 추적성 문서에는 네 번째 값이 없습니다. 아직 결정되지 않은 제안에는 대신 확장 키를 둡니다.

```yaml
---
type: Requirement
title: Retry failed jobs at most five times
description: A job that fails five times is moved to the dead-letter queue and reported.
status: draft
x-acme-awaiting-review: true
---
```

페이지는 모든 OKF 소비자에게 draft로 계속 보이고, 우리 도구는 확장 키로 제안을 찾을 수 있습니다.

**draft에는 관대하게, stable에는 엄격하게.** 우리 추적성 도구는 각 문서를 프로젝트의 규칙(필수 절, 업스트림 문서로의 링크, 테스트 커버리지)에 비추어 검사합니다. `draft` 문서에서는 오류 수준의 규칙이라도 위반은 경고로 처리합니다. 목록에는 나타나지만 빌드를 멈추지 않습니다. 사람이 문서를 검토하고 그 검토를 기록하면 도구가 문서를 `stable`로 바꾸고, 그때부터 같은 위반은 오류가 됩니다.

| 상태 | 규칙 위반 | 누가 바꾸는가 |
|---|---|---|
| `draft` | 경고. 목록에 나오고 빌드는 계속됨 | 에이전트와 사람이 이 상태로 씀 |
| `stable` | 오류. 빌드 실패 | 사람이 검토를 기록하여 |
| `deprecated` | 커버리지와 규칙에서 제외. 이 문서로 가는 링크는 보고됨 | 교체하는 누구든. 한 페이지가 대체하면 `superseded_by`와 함께 |

**검토 전에 검토자에게 경고하세요.** 검토는 무엇이 빌드를 실패시키는지를 바꿉니다. 누군가에게 문서 검토를 부탁할 때는 먼저 이렇게 알립니다. "이 문서를 검토하면 빈틈이 빌드를 실패시키기 시작합니다." 이를 모르는 검토자가 페이지를 승인해 모두가 쓰는 메인 브랜치를 빨갛게 만들 수 있기 때문입니다.

**관대하게 시작하고 나중에 조입니다.** 도구를 도입할 때 만든 추적성 문서는 모두 검토되지 않은 상태였으므로, 사람이 검토하기 전까지 어느 것도 빌드를 멈출 수 없었습니다. 도구는 프로젝트가 더 가벼운 규칙 프로필로 시작하고 나중에 엄격함을 올리는 것도 허용합니다.

**삭제하지 말고 deprecated로 표시하세요.** 교체된 문서는 `status: deprecated`로 제자리에 남습니다. 커버리지와 규칙은 이를 건너뛰고, 이 문서로 가는 링크는 후속 문서로 옮길 수 있도록 보고되며, 이력은 읽을 수 있게 남습니다. 후속 페이지를 가리키는 방법은 [superseded_by는 리포지토리가 아니라 페이지 기준 상대 경로로 쓰세요](../links/superseded-by-needs-bundle-paths.md)를 참고하세요.

## 비용과 하지 말아야 할 때

- 세 가지 값으로는 "검토 중", "법무 승인됨", "차단됨"을 표현할 수 없습니다. 이런 상태는 일반적인 OKF 소비자가 무시하는 확장 키에 둡니다.
- draft 페이지에는 아무도 읽지 않는 경고가 쌓일 수 있습니다. 엄격함은 검토가 있어야만 적용되므로, 아무도 검토하지 않는 번들은 영원히 관대한 상태로 남습니다.
- `status`가 없으면 `stable`이므로(OKF v0.3 §5.4), `status` 없이 쓴 페이지는 이미 모든 규칙을 적용받습니다. 도구가 페이지를 생성한다면 `status: draft`를 명시적으로 쓰게 하세요.

페이지에 규칙을 돌리지 않는다면 draft와 stable의 엄격함 차이는 여러분에게 중요하지 않습니다. 첫 번째 규칙은 여전히 중요합니다. status 값을 만들어 내지 마세요.

## 근거

`reasoned` 단계입니다. 명세의 `status` 정의(OKF v0.3 §5.4)를 바탕으로 만든 설계 규칙입니다. 임의의 status 값이 소비자에게 무슨 일을 일으키는지는 측정하지 않았습니다. 명세가 무슨 일이 일어나는지 말하고 있으므로 쓰지 않았을 뿐입니다.
