---
type: Practice
title: 인수 조건에 번호를 매기고, 테스트 케이스마다 검사하는 조건을 밝히게 하세요
description: "\"조건 5개와 테스트 설계 3개\" 같은 개수로는 어떤 조건을 아무도 검사하지 않는지 알 수 없습니다. 조건에 번호를 매기고 케이스가 그 번호를 인용하면, 검사 도구가 검사되지 않는 조건, 알 수 없는 번호, 조건을 3개보다 많이 밝힌 케이스를 찾아냅니다. 시험용 번들을 10가지 방식으로 망가뜨렸더니, 9가지는 예상한 발견 사항이 정확히 나왔습니다. 나머지 하나는 우리 자신의 실수 때문에 발견 사항이 하나 더 나왔습니다."
tags: [checks, requirements, test-design]
x-okfbp-nav-title: "인수 조건에 번호 매기기"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/number-acceptance-criteria-and-let-cases-name-them.md
x-okfbp-source-sha256: "650524aba74813689c191ef1c2ff121bf1983ec3ec07ff608f1659049367fc9b"
---

# 인수 조건에 번호를 매기고, 테스트 케이스마다 검사하는 조건을 밝히게 하세요

"인수 조건 5개와 테스트 설계 3개가 있는 요구사항"이라고 하면 빠짐없이 다룬 것처럼 들리지만, 어떤 조건을 어떤 테스트도 검사하지 않는지는 전혀 알려 주지 않습니다. 조건마다 번호를 붙이고, 테스트 케이스마다 어떤 번호를 검사하는지 밝히게 하세요. 그러면 코드 몇 줄로 아무도 검사하지 않는 조건을 나열할 수 있습니다.

이 방식을 추적성 도구에 넣었고, 한도는 직접 정했습니다. 이 페이지는 일부러 망가뜨린 시험용 번들에서 측정한 `measured`(측정)입니다. 자체 번들에서는 아직 조건에 번호를 매기지 않았으므로, 실제 빈틈을 얼마나 찾는지는 말할 수 없습니다.

## 대응

요구사항에서는 인수 조건마다 번호로 시작합니다.

```markdown
## Acceptance criteria

- AC1: A test name that contains an ID in the form `UT-0042` is linked to that ID.
- AC2: A name with a partial ID, such as `UT-04`, links to nothing and is reported.
- AC3: The same ID in two files is reported once per file.
```

테스트 설계에서는 기대 결과 아래의 글머리 기호 하나가 케이스 하나이며, 케이스는 검사하는 조건을 `<requirement>#<number>` 형식으로 밝힙니다.

```markdown
## Expected results

- REQ-0006#AC1: Given a test named "UT-0042 links a result", the ID `UT-0042` is returned.
- REQ-0006#AC2: Given a test named "UT-04 is too short", the list of IDs is empty and a warning is printed.
```

케이스는 해당 테스트 설계가 검증한다고 선언한 요구사항의 조건만 밝힐 수 있습니다. 이 두 형태가 갖춰지면 도구는 다음을 보고합니다.

| 발견 사항 | 의미 |
|---|---|
| criterion uncovered | 번호가 붙은 조건을 어느 테스트 설계의 어느 케이스도 밝히지 않습니다. 케이스를 추가하거나 조건을 빼세요. |
| criterion unknown | 케이스가 요구사항에 없는 번호를 밝히거나, 설계가 검증하지 않는 요구사항을 밝힙니다. |
| case overloaded | 케이스 하나가 조건을 4개 이상 밝힙니다. 실패했을 때 어느 조건이 깨졌는지 알 수 없으니 나누세요. 한도 3은 이 도구의 기본값입니다. |
| criterion duplicate | 한 요구사항 안의 두 조건에 같은 번호가 붙어 있습니다. |
| criterion unnumbered(정보) | 요구사항의 조건 가운데 일부에는 번호가 있고 일부에는 없습니다. |

번호 매기기는 선택 사항이며, 요구사항마다 정합니다. 조건에 번호가 없는 요구사항은 발견 사항을 내지 않으므로, 기존 번들은 초록색 그대로입니다. 조건 하나에 번호를 매기면, 검사 도구가 나머지에도 번호를 요구합니다.

검사 자체는 짧습니다.

```text
for design in test_designs:
    for case in design.cases:
        if len(case.criteria) > 3:
            warn("case names more than 3 criteria")
        for req, n in case.criteria:
            if req not in design.verifies or n not in req.criteria:
                warn(f"unknown criterion {req.id}#{n}")
for req in requirements_with_numbered_criteria:
    named = {n for d in designs_verifying(req) for case in d.cases
             for r, n in case.criteria if r == req}
    for n in req.criteria - named:
        warn(f"{req.id}#{n} is checked by no case")
```

## 비용과 적용하지 말아야 할 경우

- **동작이 아니라 이름을 검사합니다**. `AC1`을 인용한 케이스는 그 단계가 실제로 이 조건을 검사하든 말든 검사하는 것으로 집계됩니다. 케이스는 여전히 사람이나 검토 단계가 읽어야 합니다.
- **검사만으로 케이스의 크기가 같아지지는 않습니다**. 검사는 조건이 몰린 케이스와 빠진 조건을 찾지만, 케이스를 나누거나 합치지는 않습니다. 우리가 돌려 본 범위에서는 번호를 요구하는 것으로 충분했습니다. 각 케이스를 그 케이스가 검사하는 조건으로 시작하라고 요청받은 LLM 에이전트는 10번 중 10번, 조건 12개에 케이스 12개를 썼습니다. 조건을 2개보다 많이 밝힌 케이스는 없었습니다. 그 지시 없이 쓴 설계는 시험하지 않았습니다.
- **번호는 바뀌지 않아야 합니다**. 조건의 번호를 다시 매기면, 검사되지 않는 조건 하나와 알 수 없는 조건 하나가 생긴 것처럼 보입니다. 새 조건은 끝에 추가하고, 쓴 적 있는 번호를 다시 쓰지 마세요.
- **한도 3은 직접 고른 기본값입니다**. 각자의 케이스에 맞는 크기인지는 알지 못합니다.

## 측정한 것

번호가 붙은 조건 12개를 가진 요구사항 하나와, 케이스 12개가 각각 조건 하나를 밝히는 테스트 설계 하나로 작은 번들을 만들었습니다. 도구는 조건에 관한 발견 사항을 하나도 보고하지 않았습니다. 그다음 번들을 한 번에 한 가지 방식으로 망가뜨리고, 예상하는 발견 사항을 적은 뒤 도구를 돌렸습니다.

| 망가뜨린 것 | 발견 사항 |
|---|---|
| 없음 | 없음 |
| 케이스 하나에서 번호를 지움 | criterion uncovered |
| 케이스 하나가 존재하지 않는 번호를 밝힘 | criterion unknown, 그리고 원래 번호의 criterion uncovered |
| 케이스 하나가 조건 4개를 밝힘 | case overloaded |
| 케이스 하나가 조건 3개를 밝힘 | 없음 |
| 조건 두 개에 같은 번호가 붙음 | criterion duplicate |
| 조건 하나의 번호가 없어짐 | criterion unnumbered |
| 조건 12의 번호를 13으로 바꿈 | criterion uncovered와 criterion unknown |
| 새 조건을 추가하고 그 케이스는 없음 | criterion uncovered |
| 어떤 조건에도 번호가 없음 | 없음 |
| 케이스의 본문을 관계없는 글로 바꾸고 번호는 유지 | 없음 |

11가지 중 10가지에서 발견 사항이 예상과 같았습니다. 번호가 중복된 경우에는 도구가 알 수 없는 번호도 보고했습니다. 이것은 도구가 아니라 우리의 실수였습니다. 중복을 만들면서 조건 4가 없어졌는데, 어떤 케이스가 아직 그 번호를 밝히고 있었습니다. 망가뜨리지 않은 번들과 케이스 하나에서 번호를 지운 번들은 개수가 같습니다. 조건 12개, 테스트 설계 1개, 케이스 12개입니다. 차이는 번호로만 드러납니다. 마지막 행은 검사가 동작이 아니라 이름을 읽는다는 것을 확인해 줍니다.

LLM 에이전트에게 번호가 붙은 조건 4개와 12개를 가진 요구사항의 예상 결과를 각각 10번씩 쓰게 하기도 했습니다. 설계 20개 모두에서 도구는 빈틈도, 알 수 없는 번호도, 조건이 몰린 케이스도 찾지 않았습니다. 인용된 번호를 따로 센 결과는 20개 중 20개에서 도구와 일치했습니다. 따라서 이 시험은 에이전트가 쓴 설계에서 검사가 빈틈을 얼마나 찾는지 보여 주지 못했습니다. 찾을 빈틈이 없었기 때문입니다.

## 근거

근거 수준은 `measured`(측정)이며, 우리가 만든 번들에 대한 위의 시험이 그 측정입니다. 그 바탕에 있는 논리는, 조건의 개수와 테스트 설계의 개수만으로는 어떤 조건이 검사되지 않는지 알 수 없다는 것입니다. 자체 번들에도 도구 자체의 요구사항에도 번호가 붙은 조건은 없습니다. 실제 작업에서 발견 사항이 나온 기록도 없으므로, 실제로 빈틈을 얼마나 찾는지, 사람들이 어떻게 반응하는지는 말할 수 없습니다.
