---
type: Practice
title: 검사 도구가 실행되지 못했을 때 답은 "통과"가 아닙니다
description: 검사 도구가 다른 도구나 설정 스위치, 읽지 못하는 파일에 의존한다면, 그중 어느 것이 실패해도 "보고할 것 없음"으로 넘기지 말고 병합을 멈춰야 합니다. 고장 난 상태에서 통과하는 검사 도구는, 아무것도 찾지 못한 검사 도구와 겉으로 구별되지 않습니다.
tags: [checks, ci, reliability]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/checkers-must-fail-closed.md
x-okfbp-source-sha256: "84cd275a427ecfc47c8af7fc5fb9635d2c776e163301eaf0ca493d3d50882eb2"
---

# 검사 도구가 실행되지 못했을 때 답은 "통과"가 아닙니다

자기 일을 할 수 없는 검사는 통과하지 말고 실패해야 합니다. 호출할 다른 도구가 없거나, 출력이 알아볼 수 없는 형태이거나, 설정에서 해당 규칙이 꺼져 있거나, 필요한 파일을 파싱할 수 없다면 그 사실을 문제로 보고하고 멈추세요. 그러지 않으면 고장 난 검사 도구와 문제없는 번들이 똑같이 초록색 결과를 내고, 아무도 둘을 구별하지 못합니다.

## 명세도 같은 선택을 했습니다

명세는 오래된 페이지 판정에 이 규칙을 적용합니다. 소비자는 해석할 수 없는 `stale_after` 값을 최신으로 취급해서는 안 됩니다(MUST NOT, [OKF v0.3 §5.5, §11](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). "판단할 수 없었다"를 "문제없다"로 읽어서는 안 된다는 뜻입니다. 팀의 규칙을 위해 직접 만드는 검사 도구도 같은 원칙을 따라야 합니다.

## 대응

설계 페이지용 검사 도구는 일의 일부를 다른 도구에 맡깁니다. 페이지를 마지막으로 확인한 뒤에 그 페이지가 설명하는 코드와 설정이 바뀌었는지를 추적성 도구에 묻습니다. 이 위임이 실패하는 경우는 여러 가지여서, 하나씩 목록으로 적었습니다.

- 추적성 도구가 실행되지 않습니다(설치되지 않았거나, 비정상 종료하거나, 예상하지 못한 종료 코드를 냅니다).
- 출력이 검사 도구가 기대하는 형태가 아닙니다(새 버전에서 형식이 바뀌었습니다).
- 검사 도구가 의존하는 드리프트 규칙이 프로젝트 설정에서 꺼져 있습니다.
- 추적성 도구 자체의 설정 파일을 파싱할 수 없습니다.

어느 경우에도 검사 도구는 "페이지가 최신이다"라고 결론 내리지 않습니다. 위임한 검사가 고장 났다는 줄을 출력하고, 반영 단계는 푸시를 거부합니다. 이 줄이 하나라도 있으면, 이번 변경이 설명 대상 파일을 건드렸는지와 관계없이 병합을 멈춥니다. 이 줄이 남아 있는 동안에는 다른 결과도 믿을 수 없기 때문입니다.

```text
check_design_pages():
    try:
        result = run("trace-tool lint --json")
    except ToolMissing or NonzeroUnexpected:
        return [BROKEN("traceability check did not run")]
    if not matches_expected_shape(result):
        return [BROKEN("traceability output has an unknown shape")]
    if config.disables("drift"):
        return [BROKEN("the drift rule is switched off; cannot tell if pages are current")]
    return problems_from(result)

land():
    problems = check_design_pages()
    if any(p.kind == BROKEN for p in problems):
        stop(exit=1)                       # regardless of which files changed
    if any(p.file in touched_files for p in problems):
        stop(exit=1)
```

경우마다 동작을 그대로 이름으로 삼은 테스트가 있습니다. "추적성 도구가 실행되지 않으면 페이지가 최신이라고 취급하지 않고 보고한다"가 그 예이고, 알 수 없는 출력 형태와 꺼진 규칙에도 같은 식의 테스트가 있습니다.

## 같은 실수의 작은 버전

검사 도구의 `stamp` 명령은 페이지 경로를 인자로 받습니다. 누군가 `stamp --help`를 입력하자, 명령은 `--help`라는 이름의 페이지를 열려다 비정상 종료했습니다. 피해는 없었지만, 명령이 이해하지 못한 인자를 데이터로 받아들인 셈입니다.

다음과 같이 고쳤습니다. `-h`와 `--help`는 사용법을 출력하고 0으로 종료합니다. 그 밖에 명령이 알아보지 못하는 인자는 표준 오류에 출력하고 2로 종료합니다. 알 수 없는 입력은 추측하지 않고 보고합니다.

## 비용과 적용하지 말아야 할 경우

- **의존하는 도구가 하나 늘 때마다 작업이 막힐 수 있는 경로도 하나 늘어납니다**. 추적성 도구가 고장 나면 고칠 때까지 아무도 변경을 반영할 수 없습니다. 설계 페이지에서는 이를 감수합니다. 여기서 조용히 통과시키면 설정이 문서와 어긋나도 아무도 알아채지 못하기 때문입니다.
- **실패 유형마다 이름을 붙여야 합니다**. "무엇이든 잡아서 실패시킨다"는 너무 거칩니다. 어느 부분이 고장 났는지 메시지에 나와야 누군가 빠르게 고칠 수 있습니다.

잘못된 "통과"의 비용이 크고, 사람들이 믿고 기대는 경로에 검사 도구가 있다면 fail closed(실패 시 차단)로 만드세요. 아무도 게이트로 삼지 않는 권고용 보고라면, 눈에 띄는 경고를 내고 통과시키는 편이 대체로 낫습니다. 권고용 검사 때문에 작업 흐름이 막히면, 사람들은 검사를 우회하는 법부터 배우기 때문입니다. 반대 방향의 경우는 [관계없는 작업을 막지 않기](dont-block-unrelated-work.md)를 참고하세요.

## 근거

근거 수준은 `reasoned`(추론)입니다. 해석할 수 없는 값을 다루는 명세의 방식과, 조용히 통과했을 때 드는 비용에서 이끌어 낸 설계 규칙입니다. 설계 페이지를 추적성 도구의 핑거프린트로 옮길 때 이 규칙을 정했고, 조용한 통과가 실제로 일어나는 것을 먼저 본 것은 아닙니다. `--help`를 넣었을 때의 비정상 종료는 실제로 일어났습니다. 이 동작은 동작을 이름으로 밝힌 테스트로 고정해 두었습니다. [테스트 이름이 곧 명세](test-names-as-specification.md)를 참고하세요.
