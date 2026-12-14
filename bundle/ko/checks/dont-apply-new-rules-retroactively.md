---
type: Practice
title: 새로 필수로 정한 절은 예전 기록 약 210개를 모두 실패시켰을 것이고, 새 기록에만 적용하자 처음 8개 중 3개가 검사되지 않았습니다
description: 의사 결정 기록에 "검증하지 않은 것" 절을 요구하기로 했을 때, 기존 기록 약 210개 중 이 절이 있는 기록은 하나도 없었습니다. 이 절이 있는 기록만 검사했고, 첫 주에 새 기록 8개 중 3개가 이 절을 빠뜨렸습니다. 소급 적용한 규칙은 결국 꺼진다는 점은 추론입니다.
tags: [checks, rules, migration]
x-okfbp-nav-title: "새 규칙의 소급 적용 금지"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/dont-apply-new-rules-retroactively.md
x-okfbp-source-sha256: "41cc0630d3c53e290b6da031e94a1c2d9f70c9bd82d0e74686d440dfd48478bf"
---

# 새로 필수로 정한 절은 예전 기록 약 210개를 모두 실패시켰을 것이고, 새 기록에만 적용하자 처음 8개 중 3개가 검사되지 않았습니다

검사 도구에 규칙을 추가할 때는 앞으로 쓰는 페이지부터 적용되도록 범위를 정하세요. 규칙이 생기기 전에 쓴 페이지가 그 규칙 때문에 갑자기 실패해서는 안 됩니다. 그러지 않으면 새 규칙을 처음 돌리는 순간 번들 전체가 실패하고, 지난 페이지를 한꺼번에 고쳐 쓰거나 규칙을 끄는 수밖에 없게 됩니다.

## 상황

의사 결정 기록 템플릿에 "검증하지 않은 것"이라는 절을 추가했습니다. 결정의 전제가 되는 우려 사항마다 항목을 하나씩 적고, 각 항목에는 다음 두 쌍 중 하나가 들어 있어야 합니다.

- *어떻게 확인했는가*와 *무엇을 발견했는가*, 또는
- *확인하지 않고 진행하는 이유*와 *무엇이 있으면 다시 살펴볼 것인가*.

이 형식은 검사 도구로 강제합니다. 두 쌍 어느 쪽도 없는 항목, 쌍의 한쪽만 있는 항목, 템플릿의 꺾쇠 괄호 자리 표시 문구를 채우지 않고 그대로 복사한 항목은 실패합니다.

그 시점에는 이 절이 생기기 전에 쓴 의사 결정 기록이 이미 많았고, 그중 어느 기록에도 이 절이 없었습니다.

## 대응

규칙은 이 절이 있는 기록에만 적용합니다.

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

새 기록은 템플릿으로 만들기 때문에 처음부터 이 절이 있고, 따라서 검사 대상이 됩니다. 이전 기록은 건드리지 않습니다. 템플릿 자체는 일부러 자리 표시 문구로 가득하므로 제외합니다.

```text
$ check-bundle decisions/
decisions/move-backups-offsite.md: "What we did not verify", item 2:
  needs either how-checked + result, or why-not + revisit-when
decisions/adopt-queue.md: "What we did not verify", item 1:
  placeholder text left from the template
2 problems
```

## 모든 기록에 적용하지 않은 이유

- **이전 기록은 쓸 당시에는 틀리지 않았습니다**. 당시의 템플릿을 따랐을 뿐입니다. 지금 이 기록들을 실패시키면, 규칙이 바뀐 것을 내용의 결함처럼 보고하는 셈입니다.
- **소급해서 채우는 일은 가벼운 수정이 아닙니다**. 옛 결정의 "검증하지 않은 것"을 쓰려면 당시 작성자들이 무엇을 알고 있었는지 되짚어야 합니다. 한꺼번에 채우면 기록처럼 보이는 추측만 쌓입니다.
- **모든 곳에서 실패하는 규칙은 꺼지기 쉽습니다**. 처음 돌렸을 때 수백 건이 보고되면, 가장 손쉬운 해결책은 규칙을 느슨하게 만드는 것입니다. 범위를 좁혀 두면 중요한 곳에서는 규칙을 엄격하게 유지할 수 있습니다.

옛 기록을 다른 이유로 고치게 되면, 작성자가 이 절을 추가해도 됩니다. 그때부터 그 기록은 검사 대상이 됩니다.

## 비용과 적용하지 말아야 할 경우

- **번들 안의 형태가 고르지 않게 됩니다**. 옛 기록과 새 기록의 형태가 달라서, 독자와 도구는 두 형태를 모두 다루어야 합니다. 어느 쪽인지는 이 절이 있는지로 알 수 있습니다.
- **"절이 있는 기록에만 적용"하는 방식은 빠져나갈 수 있습니다**. 템플릿을 쓰지 않고 이 절도 없이 쓴 새 기록은 검사되지 않습니다. 실제로 그런 일이 있었습니다. 규칙이 생긴 뒤 첫 주에 쓴 의사 결정 기록 8개 가운데 3개에는 이 절이 없어서 한 번도 검사되지 않았습니다. 이것이 문제라면, 날짜나 버전 키를 보고 규칙이 생긴 뒤에 쓴 기록에는 이 절을 요구하는 두 번째 규칙을 추가하세요.

규칙을 지키지 않은 옛 페이지가 실제로 해를 끼친다면 소급 적용하세요. `type`이 빠져 소비자에게 페이지가 보이지 않는 경우([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)), 끊어진 링크, 비밀 정보가 들어 있는 경우가 그렇습니다. 이런 것은 취향의 문제가 아니라 결함입니다.

## 근거

근거 수준은 `measured`(측정)이며, 제목의 주장을 커밋 이력에서 측정했습니다. 규칙을 넣었을 때 의사 결정 기록은 약 210개였고 이 절이 있는 기록은 하나도 없었으므로, 소급 규칙이었다면 첫 실행에서 모든 기록이 실패했을 것입니다. 일주일 뒤 기록은 약 220개가 되었습니다. 이 절이 있는 기록은 6개(새 기록 8개 중 5개와 예전 기록 1개)였고, 모두 검사를 통과했습니다. 규칙이 생긴 뒤에 쓴 기록 8개 가운데 나머지 3개는 이 절이 없어서 한 번도 검사되지 않았습니다.

같은 추적성 도구를 쓰는 프로젝트 번들 약 25개에서, 발견 사항을 끄거나 정보 수준으로 낮춘 변경도 모두 세었습니다. 약 3주 동안 8건이었습니다. 그중 3건은 새 검사가 그 검사보다 먼저 쓴 내용을 실패시킨 것이 이유였습니다. 그 가운데 2건은 같은 새 검사를 두 번들이 하루 간격으로 끈 것입니다. 이 정도 건수로는 우연을 배제할 수 없습니다. 더 크게 세려면 도구를 업그레이드할 때마다 번들 전체에서 재생하고, 옛 콘텐츠에 대한 새 발견 사항이 저마다 어떻게 되었는지, 곧 꺼졌는지, 고쳐졌는지, 그대로 남았는지를 기록해야 합니다.

나머지는 추론입니다. 소급 적용하는 방식은 시도하지 않았으므로, 옛 페이지를 모두 실패시키는 규칙은 정리 프로젝트가 되거나 꺼진다는 핵심 주장은 그런 규칙이었다면 무엇이 필요했을지를 따져서 나온 것입니다. 이 절 자체와 이 절이 왜 가치 있는지는 [검증하지 않은 것을 적어 두기](../people/write-down-what-you-did-not-verify.md)에서 다룹니다. 도입할 때 옛 콘텐츠를 같은 방식으로 다루는 방법은 [섞인 번들도 유효합니다](../adopt/mixed-bundles-are-valid.md)에 있습니다.
