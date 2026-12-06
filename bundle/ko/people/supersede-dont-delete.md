---
type: Practice
title: 결정이 대체되면 이전 기록을 남기고 표시하세요
description: "이전 의사 결정 기록을 삭제하거나 다시 쓰면 그 당시 유효했던 근거가 사라집니다. 기록을 남기고, 전체가 대체되면 status를 deprecated로 하고 superseded_by를 달고, 일부만 대체되면 어느 부분이 아직 유효한지 한 줄로 적으세요."
tags: [decisions, status, lifecycle, people]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/supersede-dont-delete.md
x-okfbp-source-sha256: "7f74de45f530863f0cccc987a90634086a7f7ac16ceaac46f3670d9e610807d5"
---

# 결정이 대체되면 이전 기록을 남기고 표시하세요

새로운 결정이 이전 결정을 지우지는 않습니다. 사람과 에이전트는 링크, 검색, 이력을 통해 이전 기록을 계속 찾게 되고, 그 기록이 더 이상 유효하지 않다는 것과 대신 어디를 봐야 하는지를 바로 알아야 합니다. 우리는 대체된 의사 결정 기록을 모두 남기고, 명세의 `status`와 `superseded_by`로 표시하고, 아직 살아 있는 부분을 한 줄로 적습니다.

## 무슨 일이 있었나

몇 주 사이에 두 번, 새로운 결정이 이전 결정을 대체했습니다.

**부분 대체.** 이전 기록에는 결정이 여섯 개 있었습니다. 첫 번째는 "문서를 OKF로 옮기지 않는다"였습니다. 일주일 안에 새 기록이 이 결정 하나를 뒤집었고, 오래된 페이지를 탐지하는 방법에 관한 나머지 다섯 개는 그대로 유효했습니다. 이전 기록을 삭제하거나 전체를 deprecated로 표시했다면 살아 있는 결정 다섯 개가 가려졌을 것입니다.

**전체 대체.** 어떤 검사가 작업 세션의 종료를 막게 하던 기록이, 며칠 뒤 같은 검사가 알려 주기만 하게 하는 기록으로 대체되었습니다 ([작업을 막는 데 쓰기 전에, 도구를 문제를 보여 주는 데 먼저 쓰세요](visibility-over-enforcement.md) 참고). 이전 기록에서 아직 적용되는 것은 없었습니다.

## 우리가 한 일

### 기록 전체가 대체될 때: deprecated와 superseded_by

명세는 `status`에 `draft`, `stable`, `deprecated` 세 값을 주고, `superseded_by`는 deprecated인 개념을 대체하는 경로 하나를 가리킵니다 (OKF v0.3 §5.4). 우리는 이전 기록에 둘 다 설정하고 본문은 그대로 두었습니다.

```yaml
---
type: Decision
title: "Block the end of a session until documents and code agree"
description: Replaced. The end-of-session check now notifies instead of blocking.
status: deprecated
superseded_by: 0058-warn-at-session-end.md
---
```

`superseded_by`는 경로 필드입니다. 앞에 `/`가 없는 경로는 그 경로를 담은 파일의 디렉터리 기준으로, 앞에 `/`가 있으면 번들 루트 기준으로 해석됩니다 (OKF v0.3 §6, §6.2). 이전 기록을 기준으로 한 상대 경로로 쓰세요. 우리는 처음에 이 경로를 리포지토리 루트 기준으로 썼는데, 이것은 두 형식 어디에도 속하지 않습니다. 참조 유효성 검사 도구가 열 개에서 경고했고, 하나는 존재하지 않는 파일을 가리키고 있었습니다. [superseded_by에는 번들 경로가 필요합니다](../links/superseded-by-needs-bundle-paths.md)를 참고하세요.

### 기록의 일부가 대체될 때: 무엇이 아직 유효한지 적기

`status`는 개념 전체를 서술하므로 "결정 1은 대체되었고 결정 2~6은 유효하다"를 말할 수 없습니다. 우리는 이전 기록을 `stable`로 두고 status 절 맨 위에 한 줄을 쓰고, 인덱스에도 그 내용이 나오도록 `description`을 고쳤습니다.

```markdown
## Status

Accepted. Decision 1 (do not move documents to OKF) is replaced by
[0047 Adopt OKF for documents](0047-adopt-the-format.md). Decisions 2 to 6 still stand.
```

새 기록은 자신의 status 절에서 이전의 어느 결정을 대체하는지 정확히 적습니다.

### 개념을 옮기거나 삭제할 때

같은 생각은 결정만이 아니라 모든 개념에 적용됩니다. 개념을 옮기거나 삭제할 때 명세는 이전 경로에 짧은 deprecated 개념을 남기라고 합니다 (OKF v0.3 §5.4). 그러면 그곳을 가리키는 링크가 무슨 일이 있었는지 설명해 주는 곳에 닿습니다.

## 삭제하지 않는 이유

- **근거를 계속 읽을 수 있습니다.** 이전 기록에는 결정할 때 무엇이 알려져 있었고 무엇을 가정했는지가 적혀 있습니다. 검증하지 않은 것도 함께 적혀 있다면, 독자는 나중에 어느 가정이 틀렸는지 알 수 있습니다 ([모든 의사 결정 기록에 검증하지 않은 것을 적는 절을 두세요](write-down-what-you-did-not-verify.md) 참고).
- **링크가 계속 동작합니다.** 다른 페이지, 커밋 메시지, 이슈가 이전 기록을 번호로 인용합니다. 파일을 삭제하면 이 모두가 끊어진 링크가 됩니다.
- **독자가 걸러 낼 수 있습니다.** 소비자가 모르는 status 값은 stable로 취급되지 않으며, `deprecated`는 개념을 현재의 지식에서 빼냅니다 (OKF v0.3 §5.4). `status`를 존중하는 에이전트는 이력을 묻지 않는 한 이전 기록을 건너뜁니다.

## 비용과 하지 말아야 할 때

- **파일이 늘어납니다.** 대체된 기록이 인덱스에 쌓입니다. 인덱스를 훑는 독자가 건너뛸 수 있도록 설명을 "Replaced"로 시작하게 하세요.
- **부분 대체는 주의가 필요합니다.** 한 줄 메모는 잊기 쉽고 검사 도구가 검증할 수도 없습니다. 새 결정을 검토할 때 함께 검토하세요.
- **초안에는 해당하지 않습니다.** 한 번도 승인되지 않은 기록은 삭제하거나 다시 써도 됩니다. 아무도 그것에 의존하지 않았습니다.

## 어떻게 알았나

우리가 겪었습니다. 부분 대체 한 번과 전체 대체 한 번, 두 형태를 모두 썼으며, `superseded_by`의 경로 실수는 명세의 참조 유효성 검사 도구를 우리 번들에 돌려서 찾았습니다.
