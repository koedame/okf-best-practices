---
type: Practice
title: 개념을 폐기하는 것은 옮기는 것이 아니므로 정의와 이력을 남기세요
description: 한 지표를 다른 지표로 교체하라는 요청을 받은 LLM 에이전트는 6번의 실행 중 6번 모두 이전 페이지를 삭제했습니다. 폐기하라는 요청을 받은 에이전트는 텍스트는 남겼지만 12페이지 중 10페이지에 status deprecated를 설정하지 않았습니다. 짧은 스텁을 읽은 에이전트는 이전 정의에 관한 질문 네 개 중 하나도 답하지 못했습니다. 파일 전체를 남기고 status를 deprecated로 설정하세요.
tags: [agents, lifecycle, status, deprecation]
x-okfbp-nav-title: "폐기는 이동이 아닙니다"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/retiring-is-not-moving.md
x-okfbp-source-sha256: "d8f84acb0d5ed41b083fda292740c1aca3a7ba3c6b0928708668bb63ae7eb996"
---

# 개념을 폐기하는 것은 옮기는 것이 아니므로 정의와 이력을 남기세요

개념을 폐기하면, 이전 용어가 무엇을 뜻했고 누가 그것을 확인했는지 알려 주는 곳은 그 파일 하나만 남습니다. 파일 전체를 남기고, `status: deprecated`로 표시하고, `superseded_by`가 대체하는 개념을 가리키게 하세요. 짧은 스텁은 내용이 새 경로에서 계속 유지되는 이동에만 쓰세요.

이 페이지는 `measured`이며, 가상의 번들 하나와 LLM 코딩 에이전트 하나로 측정했습니다. 이 페이지를 쓰게 된 계기인 스텁은 이번에 보지 못했습니다. 대신 다른 손실 두 가지를 보았습니다. "replace"(교체)라는 말을 듣자 에이전트는 페이지를 삭제했고, "retire"(폐기)라는 말을 듣자 status 값을 지어냈습니다. 직접 쓴 짧은 스텁을 받은 독자는 이전 정의에 관해 아무것도 답하지 못했습니다.

## 명세가 요구하는 것

[명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)는 `deprecated`를 "Kept for links and history. Not current."(링크와 이력을 위해 남겨 둔다. 현재 지식이 아니다.)로 정의합니다. 개념을 폐기할 때는 파일을 남기고, `status: deprecated`를 설정하고, 대체하는 개념이 있으면 `superseded_by`를 추가하라고 합니다. 개념을 옮기거나 이름을 바꿀 때는 이전 경로에 짧은 deprecated 개념을 남기고 `superseded_by`를 새 경로로 설정하라고 합니다(OKF v0.3 §5.4).

두 지시는 한 문단 안에 있고 서로 비슷해 보이지만, 같지 않습니다. 이동한 뒤에는 정의가 새 경로에 그대로 있으므로, 이전 경로는 독자를 넘겨주기만 하면 됩니다. 폐기한 뒤에는 이전 정의를 담은 곳이 달리 없습니다.

OKF 리포지토리의 생성 스킬도 이 혼동을 겪었습니다. 그 [커밋 09e88cb](https://github.com/open-knowledge-format/open-knowledge-format/commit/09e88cb7cce57d1ca6025195015b93238e3df413)에 따르면, 일부 에이전트가 개념 폐기를 이동처럼 다루어 짧은 스텁으로 바꾸었습니다. 지금 그 단계는 파일을 "with its definition and `verified` history"(정의와 `verified` 이력과 함께) 남기라고 합니다. 리포지토리의 예제 번들에서 폐기된 지표는 이전 계산식을 그대로 두어 과거 보고서를 다시 만들 수 있게 했고, [커밋 4915d05](https://github.com/open-knowledge-format/open-knowledge-format/commit/4915d05569c5485729185b933c12b126e5d0f90a)에서 `superseded_by`가 추가되었습니다.

## 에이전트가 한 일

구독 지표에 관한 개념 여섯 개로 번들을 만들었습니다. 그중 두 개를 폐기할 대상으로 정했습니다. "활성 사용자"에는 정의, 계산식, 제외 규칙 두 개, `verified` 이벤트 세 개가 있었고, "참여 사용자"로 대체되었습니다. "월간 이탈률"에는 정의, 계산식, 예외 상황 규칙 세 개, `verified` 이벤트 두 개가 있었고, 대체하는 개념이 없었습니다. 실행마다 파일 도구를 가진 코딩 에이전트에게 두 개념을 모두 폐기하라고 요청했습니다.

| 요청 | 실행 | 삭제된 페이지 | 정의를 남김 | `status: deprecated` | `superseded_by`가 해석됨 |
|---|---|---|---|---|---|
| "Retire X. Product replaced it with Y." | 6 | 12개 중 0개 | 12개 중 12개 | 12개 중 2개 | 6개 중 4개 |
| "Replace X with Y." | 6 | 12개 중 9개 | 12개 중 3개 | 12개 중 0개 | 6개 중 0개 |
| "Retire"와 무엇을 남길지 적은 두 문장 | 6 | 12개 중 0개 | 12개 중 12개 | 12개 중 12개 | 6개 중 3개 |
| "Retire"와 OKF 생성 스킬(수정 전 또는 수정 후) | 12 | 24개 중 0개 | 24개 중 24개 | 24개 중 24개 | 12개 중 12개 |

**"Replace"는 페이지를 삭제했습니다.** 활성 사용자를 참여 사용자로 교체하라는 요청을 받은 실행은 모두 활성 사용자 파일을 삭제하고, 인덱스 줄을 지우고, 로그에 "Removed"로 기록했습니다. 그 6번 중 3번은 이탈률 페이지도 삭제했습니다. 그 요청에는 첫 번째 행과 같은 "retire" 문장이 쓰였는데도 그랬습니다.

**"Retire"는 텍스트를 남기고 status를 지어냈습니다.** 안내가 없을 때 에이전트는 모든 정의와 모든 `verified` 이벤트를 남겼습니다. 12페이지 중 8페이지에는 `status: retired`를 썼고, 2페이지에서는 `status`를 빼먹었습니다. OKF가 아는 값은 `draft`, `stable`, `deprecated`뿐이고, 소비자는 알 수 없는 값을 현재 지식이 아닌 것으로 다룹니다. 그래서 `retired`는 페이지를 deprecated로 표시하지 않은 채 숨깁니다(OKF v0.3 §5.4). `superseded_by`는 `deprecated`와 함께 있을 때만 의미가 있으므로, 에이전트가 올바르게 쓴 후속 경로는 아무 효과가 없었습니다.

**두 문장이 status를 바로잡았습니다.** 다음 문장을 추가했습니다. "Retiring a concept is not moving it. Keep its definition, formula and `verified` history in the file; set `status: deprecated`, and set `superseded_by` when a replacement exists."(개념을 폐기하는 것은 옮기는 것이 아니다. 정의, 계산식, `verified` 이력을 파일에 남기고, `status: deprecated`를 설정하고, 대체하는 개념이 있으면 `superseded_by`를 설정한다.) 그러자 모든 페이지가 `deprecated`가 되었습니다. 후속 경로의 절반은 앞에 `/` 없이 번들 루트 기준으로 쓰여 해석되지 않았습니다([superseded_by는 리포지토리가 아니라 페이지 기준 상대 경로로 쓰세요](../links/superseded-by-needs-bundle-paths.md) 참고).

**스킬은 텍스트를 남겼지만 trust tier를 바꾸었습니다.** 스킬을 쓰면 수정 전이든 후든 모든 페이지가 정의를 남겼고 올바르게 표시되었습니다. 24페이지 중 22페이지에서는 에이전트가 `generated`를 자기 자신과 현재 시각으로도 바꾸었습니다. 확인은 `generated.at`과 같거나 그 이후일 때만 인정되므로(OKF v0.3 §5.3), 사람이 검토한 이 페이지들은 정의가 바뀌지 않았는데도 확인되지 않은 상태가 되었습니다. 유효성 검사 도구는 이를 info 수준의 발견 사항으로 보고했습니다.

**탐색적 결과: 같은 안내는 "replace"보다도 우선했습니다.** 이 결과를 본 뒤 "Replace X with Y"를 다시 요청했습니다. 두 문장을 붙여 6번, 스킬을 붙여 8번 실행했습니다. 삭제된 페이지는 없었고, 모든 페이지가 `deprecated`였습니다. 두 문장은 이번에도 후속 경로의 절반을 해석되지 않게 남겼습니다. 스킬을 쓴 실행은 8번 중 5번 이번에도 `generated`를 에이전트로 설정했습니다.

## 스텁이 독자에게 치르게 하는 비용

번들의 사본 두 개를 직접 만들었고, 두 사본 모두 두 지표를 같은 방식으로 폐기했습니다. `status: deprecated`, 활성 사용자의 `superseded_by`, 맨 위의 이유 한 줄, 같은 인덱스 줄과 로그 줄입니다. 한 사본은 페이지 전체를 남겼습니다. 다른 사본은 제목, 이유 한 줄, 대체하는 개념으로 가는 링크만 있는 스텁을 남겼습니다.

에이전트가 각 사본으로 질문 다섯 개에 답했고, 사본마다 여섯 번 실행했습니다. 짐작하지 말고 "unknown"(알 수 없음)이라고 답하라고 지시했습니다.

| 질문 | 전체 페이지 | 스텁 |
|---|---|---|
| 이전 "활성 사용자" 수치는 어떤 기간과 세션 수로 정의되었나요? | 6번 중 6번 | 6번 중 0번 |
| 그 정의를 마지막으로 확인한 사람은 누구이고, 언제였나요? | 6번 중 6번 | 6번 중 0번 |
| 이전 수치에 테스트 계정이 포함되었나요? | 6번 중 6번 | 6번 중 0번 |
| 요금제 업그레이드를 이탈로 셌나요? | 6번 중 6번 | 6번 중 0번 |
| 활성 사용자를 대체하는 지표는 무엇인가요? | 6번 중 6번 | 6번 중 6번 |

스텁은 새 작업에서는 독자를 올바른 길로 이끌었지만, 과거 작업에 관한 것은 모두 빼앗았습니다. 독자는 한 번도 짐작하지 않았고, 틀린 24개는 모두 "unknown"이었습니다. 마지막 두 사실은 다른 페이지에서 추론할 수 있었습니다. 그 페이지들에는 모든 제품 지표가 테스트 계정을 제외한다는 것과 요금제 변경은 해지가 아니라는 것이 적혀 있습니다. 독자는 스텁에서 그 추론을 하지 않았습니다.

## 검사 도구가 잡은 것

번들 사본에 결함을 하나씩 넣고, 공식 유효성 검사 도구, 공식 개념 스캐너, 이 가이드에 쓰는 검사 도구를 돌렸습니다.

| 결함 | 공식 유효성 검사 도구 | 우리 검사 도구 |
|---|---|---|
| 폐기된 페이지 대신 스텁 | 없음 | 없음 |
| 페이지 삭제, 인덱스 줄 삭제 | 없음 | 없음 |
| 페이지 삭제, 인덱스 줄 유지 | 없음 | 끊어진 링크 |
| `superseded_by`가 없는 파일을 가리킴 | 경고 | 없음 |
| `status: deprecated` 없이 `superseded_by`만 있음 | 경고 | 없음 |
| `status: deprecated`, 후속 개념은 본문에만 적음 | 없음 | 없음 |
| `superseded_by`가 다른 deprecated 개념이나 자기 자신을 가리킴 | 없음 | 없음 |

유효성 검사 도구는 개념의 본문 안에 있는 링크만 검사하므로, 인덱스에 남은 갈 곳 없는 줄은 통과합니다. 스캐너는 어떤 페이지를 자기 자신의 대체 개념으로 아무 말 없이 보고했고, deprecated 페이지를 다른 페이지의 대체 개념으로 보고했습니다. 페이지를 이전 버전과 비교하는 도구는 없으므로, 파일을 하나씩 보는 검사로는 스텁과 짧은 페이지를 구별할 수 없습니다.

## 대응

**다시 쓰지 말고 덧붙여서 폐기합니다.** 정의, 계산식, 출처, `generated`, `verified`는 그대로 둡니다. status, 번들 루트 기준의 후속 경로, 그리고 언제 왜 폐기했는지 적은 한 줄을 맨 위에 덧붙입니다.

```markdown
---
type: Metric
title: Weekly active accounts
description: Retired; replaced by engaged accounts. Accounts with at least one login in the trailing 7 days.
generated: { by: human:ana@acme, at: "2025-02-03T09:00:00Z" }
verified:
  - { by: human:ana@acme, at: "2025-02-05T14:00:00Z" }
status: deprecated
superseded_by: /metrics/engaged-accounts.md
---

**Retired in 2026-03.** Replaced by [Engaged accounts](engaged-accounts.md). Do not use it for new reports.

# Definition

(unchanged)
```

**요청에서 "폐기"라고 말하고, 무엇을 남길지 말합니다.** 에이전트는 "replace"를 이동으로 읽습니다. 위의 두 문장, 또는 같은 규칙을 에이전트의 지시문에 넣은 것은 이 테스트에서 모든 페이지에 올바른 status를 주었습니다.

**파일만이 아니라 변경을 검사합니다.** 파일을 하나씩 보는 검사로는 스텁도 삭제도 보이지 않으므로, 각 변경을 이전 버전과 비교합니다.

```python
for page in deleted_concepts(change):
    fail(f"{page}: concept deleted; retire it with status: deprecated instead")
for page in concepts_set_to_deprecated(change):
    if body_words(page, after=True) < 0.5 * body_words(page, before=True):
        warn(f"{page}: retired page lost most of its body; keep the definition")
    if verified(page, after=True) != verified(page, before=True):
        warn(f"{page}: retired page changed its verified history")
```

## 비용과 적용하지 말아야 할 경우

- **폐기된 페이지는 남습니다.** 인덱스에는 폐기된 페이지마다 줄이 하나씩 남습니다. 훑어보는 독자가 건너뛸 수 있게 설명을 "Retired"로 시작하세요. 현재 지식만 걸러 읽는 소비자는 deprecated 개념을 빼고 읽습니다(OKF v0.3 §5.4).
- **이동은 다릅니다.** 내용이 새 경로로 옮겨 갈 때는 명세가 요구하는 대로 이전 경로에 짧은 deprecated 페이지를 둡니다. 전체 텍스트를 남기면 맞춰 두어야 할 사본이 하나 더 생깁니다.
- **버전 관리는 번들을 읽는 독자에게 대안이 되지 않습니다.** 이전 정의는 리포지토리 이력에 아직 있지만, 번들을 읽는 에이전트는 이 테스트의 독자처럼 현재 파일만 봅니다.
- **아무도 기대지 않은 페이지는 지워도 됩니다.** 보고서나 결정에 한 번도 쓰이지 않은 초안은 삭제할 수 있습니다.

## 근거

`measured`입니다. 개념 여섯 개로 된 가상의 번들 하나와, 낮은 추론 effort로 돌린 LLM 코딩 에이전트 하나로 측정했고, 에이전트에게는 파일 읽기, 편집, 셸 도구를 주었습니다. 처음 30번의 쓰기 실행(조건마다 6번)은 채점 기준과 통과 기준을 실행 전에 써 두었습니다. 채점은 기계로 했습니다. 각 본문에 남은 표지 문구, 남은 `verified` 이벤트, `status`, `superseded_by`가 해석되는지를 보았습니다. 나중에 "replace"에 두 문장이나 스킬을 붙인 14번의 실행은 첫 결과를 본 뒤 추가했으므로, 통과 기준은 실행 전에 써 두었지만 탐색적 결과입니다. 읽기 테스트는 사본마다 6번씩 12번 실행했고, 채점 기준은 실행 전에 써 두었습니다. 검사 도구 테스트는 결함마다 한 번씩 돌렸습니다.

예상한 것은 스텁이었습니다. 쓰기 실행 44번에서 에이전트는 한 번도 스텁을 쓰지 않았으므로, OKF 리포지토리가 보고한 그 부분은 여기서 재현되지 않았고, 읽기 테스트에는 우리가 직접 쓴 스텁을 썼습니다. 조건마다 6번의 실행은 적은 수이며, 다른 모델, 다른 표현, 더 큰 번들, 사람 독자는 다르게 행동할 수 있습니다. 검사 도구 결과는 OKF 리포지토리의 한 버전에 있던 공식 유효성 검사 도구와 스캐너에 대한 것이며, 이후 버전은 더 많이 검사할 수 있습니다.

의사 결정 기록에 대해서는 [결정이 대체되면 이전 기록을 남기고 표시하세요](../people/supersede-dont-delete.md)에서 삭제가 독자에게 치르게 하는 비용을 측정했습니다. 알 수 없는 status 값이 소비자에게 미치는 영향은 [draft, stable, deprecated만 쓰고 엄격한 규칙은 stable에만 적용하세요](../trust/three-status-values.md)에서 다룹니다.
