---
type: Practice
title: 새 규칙은 기존 페이지 전체가 아니라 새 페이지에 적용하기
description: 의사 결정 기록에 "검증하지 않은 것" 절을 요구하게 되었을 때, 검사 도구는 그 절이 있는 기록에만 규칙을 적용하고 이전 기록은 그대로 두었습니다. 기존 페이지를 전부 실패시키는 새 규칙은 결정 하나를 정리 프로젝트로 키우거나, 아무도 켜지 않는 규칙으로 만듭니다.
tags: [checks, rules, migration]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/dont-apply-new-rules-retroactively.md
x-okfbp-source-sha256: "1d3f79f7be40f56f21860c9b3138efcf14496c97cbf33e51583d3ddf81250700"
---

# 새 규칙은 기존 페이지 전체가 아니라 새 페이지에 적용하기

검사 도구에 규칙을 추가할 때는 앞으로 쓰는 페이지부터 적용되도록 범위를 정하십시오. 규칙이 생기기 전에 쓴 페이지가 그 규칙 때문에 갑자기 실패해서는 안 됩니다. 그렇지 않으면 새 규칙을 처음 돌리는 순간 번들 전체가 빨갛게 되어, 과거를 한 번에 전부 고쳐 쓰거나 규칙을 끄거나 둘 중 하나를 해야 합니다.

## 상황

의사 결정 기록 템플릿에 "검증하지 않은 것"이라는 절을 추가했습니다. 결정이 기대고 있는 걱정거리마다 항목을 하나씩 적고, 각 항목에는 다음 두 쌍 중 하나가 들어 있어야 합니다.

- *어떻게 확인했는가*와 *무엇을 발견했는가*, 또는
- *확인하지 않고 진행하는 이유*와 *무엇이 있으면 다시 살펴볼 것인가*.

검사 도구가 이를 강제합니다. 두 쌍 어느 쪽도 없는 항목, 쌍의 절반만 있는 항목, 템플릿의 꺾쇠 괄호 자리 표시 문구를 채우지 않고 그대로 복사한 항목은 실패합니다.

그 시점에 이 절이 생기기 전에 쓴 의사 결정 기록이 많이 있었고, 그중 어느 것에도 이 절은 없었습니다.

## 한 일

규칙은 이 절이 있는 곳에만 적용됩니다.

```text
check_unverified_section(record):
    if record.path is the template:
        return []                                  # the template is the example, not a record
    section = find_heading(record, "What we did not verify")
    if section is None:
        return []                                  # written before the rule; not checked
    problems = []
    for item in items(section):
        if has_placeholder(item):
            problems.append("placeholder text left from the template")
        elif not (has_pair(item, "checked", "found") or has_pair(item, "not checked because", "revisit when")):
            problems.append("needs either how-checked + result, or why-not + revisit-when")
    return problems
```

새 기록은 템플릿으로 만들기 때문에 이 절을 갖고 있으며 검사 대상이 됩니다. 이전 기록은 건드리지 않습니다. 템플릿 자체는 일부러 자리 표시 문구로 가득하므로 제외합니다.

```text
$ check-bundle decisions/
decisions/move-backups-offsite.md: "What we did not verify", item 2:
  needs either how-checked + result, or why-not + revisit-when
decisions/adopt-queue.md: "What we did not verify", item 1:
  placeholder text left from the template
2 problems
```

## 전부에 적용하지 않은 이유

- **이전 기록은 쓸 당시에는 틀리지 않았습니다.** 그때의 템플릿을 따랐습니다. 지금 이를 실패시키면 규칙이 바뀐 것을 내용의 결함으로 보고하는 셈입니다.
- **소급해서 채우는 일은 가벼운 수정이 아닙니다.** 옛 결정의 "검증하지 않은 것"을 쓰려면 당시 작성자들이 무엇을 알았는지 재구성해야 합니다. 한꺼번에 하면 기록처럼 보이는 추측이 생깁니다.
- **모든 곳에서 실패하는 규칙은 꺼지기 쉽습니다.** 처음 돌렸을 때 수백 건이 보고되면 가장 쉬운 해결책은 규칙을 약하게 만드는 것입니다. 범위를 좁혀 두면 중요한 곳에서는 규칙이 엄격하게 유지됩니다.

옛 기록을 다른 이유로 수정하게 되었다면 작성자가 이 절을 추가해도 좋고, 그때부터는 검사 대상이 됩니다.

## 비용, 그리고 하지 말아야 할 때

- **번들이 고르지 않게 됩니다.** 옛 기록과 새 기록의 형태가 달라서 독자나 도구가 둘 다 다루어야 합니다. 이 절이 있는지로 어느 쪽인지 알 수 있습니다.
- **"절이 있는 곳에만 적용"하는 방식은 피해 갈 수 있습니다.** 템플릿을 쓰지 않고 이 절도 없이 쓴 새 기록은 검사되지 않습니다. 그것이 문제라면 날짜나 버전 키를 사용해 규칙보다 새로운 기록에는 이 절을 요구하는 두 번째 규칙을 추가하십시오.

옛 페이지가 그 규칙 없이는 실제로 해로울 때는 소급 적용하십시오. 소비자에게 페이지가 보이지 않게 만드는 `type` 누락([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)), 끊어진 링크, 비밀 정보가 그런 경우입니다. 이것들은 취향이 아니라 결함입니다.

## 어떻게 알았나

이것은 설계 결정이며, 소급 규칙이 요구했을 일을 따져서 이끌어 냈습니다. 소급 적용 버전을 직접 시도해 결과를 측정하지는 않았습니다. 이 절 자체와 이 절이 가치 있는 이유는 [검증하지 않은 것을 적어 두기](../people/write-down-what-you-did-not-verify.md)에서 다룹니다. 도입 과정에서 옛 콘텐츠를 다루는 같은 접근은 [마이그레이션한 페이지와 하지 않은 페이지가 한 번들에 있어도 됩니다](../adopt/mixed-bundles-are-valid.md)에 있습니다.
