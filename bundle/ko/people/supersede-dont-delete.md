---
type: Practice
title: 결정이 대체되면 이전 기록을 남기고 표시하세요
description: "이전 의사 결정 기록을 삭제하거나 고쳐 쓰면 당시 유효했던 판단 근거가 사라집니다. 기록은 남겨 두고, 전체가 대체되면 status를 deprecated로 바꾸고 superseded_by를 다세요. 일부만 대체되면 어느 부분이 아직 유효한지 한 줄로 적으세요."
tags: [decisions, status, lifecycle, people]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/supersede-dont-delete.md
x-okfbp-source-sha256: "7f74de45f530863f0cccc987a90634086a7f7ac16ceaac46f3670d9e610807d5"
---

# 결정이 대체되면 이전 기록을 남기고 표시하세요

새 결정이 나와도 이전 결정이 사라지지는 않습니다. 사람과 에이전트는 링크, 검색, 이력을 따라 이전 기록에 계속 닿게 되므로, 그 기록이 더 이상 유효하지 않다는 것과 대신 어디를 봐야 하는지를 바로 알 수 있어야 합니다. 대체된 의사 결정 기록은 모두 남기고, 명세의 `status`와 `superseded_by`로 표시하며, 아직 유효한 부분을 한 줄로 적습니다.

## 있었던 일

몇 주 사이에 새 결정이 이전 결정을 대체한 일이 두 번 있었습니다.

**부분 대체**. 이전 기록에는 결정이 여섯 개 있었습니다. 첫 번째는 "문서를 OKF로 옮기지 않는다"였습니다. 일주일 안에 새 기록이 이 결정 하나를 뒤집었고, 오래된 페이지를 탐지하는 방법에 관한 나머지 다섯 개는 그대로 유효했습니다. 이전 기록을 삭제하거나 전체를 deprecated로 표시했다면 아직 유효한 결정 다섯 개까지 가려졌을 것입니다.

**전체 대체**. 한 검사가 작업 세션의 종료를 막도록 정한 기록이, 며칠 뒤 같은 검사가 알리기만 하도록 정한 기록으로 대체되었습니다 ([도구는 작업을 막기 전에 먼저 문제를 보여 주는 데 쓰세요](visibility-over-enforcement.md) 참고). 이전 기록에서 아직 적용되는 내용은 없었습니다.

## 대응

### 기록 전체가 대체될 때: deprecated와 superseded_by

명세에서 `status`의 값은 `draft`, `stable`, `deprecated` 세 가지이고, `superseded_by`는 deprecated인 개념을 대체하는 경로 하나입니다 (OKF v0.3 §5.4). 이전 기록에 두 키를 모두 설정하고 본문은 그대로 두었습니다.

```yaml
---
type: Decision
title: "Block the end of a session until documents and code agree"
description: Replaced. The end-of-session check now notifies instead of blocking.
status: deprecated
superseded_by: 0058-warn-at-session-end.md
---
```

`superseded_by`는 경로 필드입니다. 앞에 `/`가 없는 경로는 그 경로가 적힌 파일의 디렉터리를, `/`로 시작하는 경로는 번들 루트를 기준으로 해석합니다 (OKF v0.3 §6, §6.2). 이전 기록 기준의 상대 경로로 쓰세요. 처음에는 리포지토리 루트 기준으로 썼는데, 이는 두 형식 어느 쪽에도 맞지 않습니다. 참조 유효성 검사 도구가 열 군데에서 경고했고, 그중 하나는 존재하지 않는 파일을 가리키고 있었습니다. [superseded_by에는 번들 경로가 필요합니다](../links/superseded-by-needs-bundle-paths.md)를 참고하세요.

### 기록의 일부가 대체될 때: 무엇이 아직 유효한지 적기

`status`는 개념 전체의 상태이므로 "결정 1은 대체되었고 결정 2~6은 유효하다"를 나타낼 수 없습니다. 그래서 이전 기록을 `stable`로 둔 채 status 절 맨 위에 한 줄을 적고, 인덱스에도 그 내용이 나오도록 `description`을 고쳤습니다.

```markdown
## Status

Accepted. Decision 1 (do not move documents to OKF) is replaced by
[0047 Adopt OKF for documents](0047-adopt-the-format.md). Decisions 2 to 6 still stand.
```

새 기록에는 status 절에 이전 기록의 어느 결정을 대체하는지 정확히 적습니다.

### 개념을 옮기거나 삭제할 때

이 방식은 결정뿐 아니라 모든 개념에 해당합니다. 명세는 개념을 옮기거나 삭제할 때 이전 경로에 짧은 deprecated 개념을 남기라고 합니다 (OKF v0.3 §5.4). 그러면 이전 경로를 가리키던 링크가, 무슨 일이 있었는지 설명하는 페이지로 이어집니다.

## 삭제하지 않는 이유

- **근거를 계속 읽을 수 있습니다**. 이전 기록에는 결정할 때 무엇을 알고 있었고 무엇을 가정했는지가 적혀 있습니다. 검증하지 않은 것도 함께 적혀 있다면, 독자는 나중에 어느 가정이 틀렸는지 알 수 있습니다 ([모든 의사 결정 기록에 검증하지 않은 것을 적는 절을 두세요](write-down-what-you-did-not-verify.md) 참고).
- **링크가 계속 동작합니다**. 다른 페이지, 커밋 메시지, 이슈가 이전 기록을 번호로 참조합니다. 파일을 삭제하면 이 링크가 모두 끊어집니다.
- **독자가 걸러 낼 수 있습니다**. 소비자는 알 수 없는 status 값을 stable로 취급하지 않으며, `deprecated`인 개념은 현재 지식에서 뺍니다 (OKF v0.3 §5.4). `status`를 따르는 에이전트는 이력을 묻는 질문이 아니면 이전 기록을 건너뜁니다.

## 비용과 적용하지 말아야 할 경우

- **파일이 늘어납니다**. 대체된 기록이 인덱스에 쌓입니다. 인덱스를 훑는 독자가 건너뛸 수 있도록 설명을 "Replaced"로 시작하세요.
- **부분 대체는 주의가 필요합니다**. 한 줄 메모는 빠뜨리기 쉽고, 검사 도구로 검증할 수도 없습니다. 새 결정을 검토할 때 이 메모도 함께 검토하세요.
- **초안에는 해당하지 않습니다**. 한 번도 승인되지 않은 기록은 삭제하거나 고쳐 써도 됩니다. 그 기록에 의존한 사람이 없기 때문입니다.

## 근거

근거 수준은 `experienced`(경험)입니다. 부분 대체 한 번과 전체 대체 한 번으로 두 형태를 모두 써 보았고, `superseded_by`의 경로 실수는 명세의 참조 유효성 검사 도구를 번들에 돌려서 찾았습니다.
