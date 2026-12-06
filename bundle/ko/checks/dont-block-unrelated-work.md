---
type: Pitfall
title: 연결되지 않은 테스트 하나가 모두의 작업을 멈춰서는 안 됩니다
description: 설계에 연결되지 않은 테스트 파일이 하나라도 있으면 main 브랜치를 실패시키는 검사가 있었습니다. 다른 사람이 추가한 테스트 하나 때문에 관계없는 작업까지 멈췄습니다. 깨진 문서에서만 실패시키고, 연결이 덜 된 것은 차단하지 말고 목록으로 보여 주세요.
tags: [checks, ci, traceability]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/dont-block-unrelated-work.md
x-okfbp-source-sha256: "537ea3637b1d5f4ebc3dcb2412fafdcfb3ae83aeeddac328c222629670dfe4da"
---

# 연결되지 않은 테스트 하나가 모두의 작업을 멈춰서는 안 됩니다

누구나 만들어 낼 수 있는 조건으로 공유 브랜치를 실패시키는 검사가 있다고 합시다. 그 조건이 지금 다루는 변경과 상관없다면, 한 사람의 빈틈 때문에 모두가 멈춥니다. 연결되지 않은 테스트를 잡는 검사가 정확히 그랬습니다. 차단은 깨진 문서에만 쓰세요. 덜 채워진 커버리지는 목록으로 보여 주세요.

## 있었던 일

추적성 도구는 각 테스트 파일을 그 파일이 검증하는 설계 문서에 연결합니다. 메인 테스트 스위트에 테스트를 하나 추가했습니다. 어떤 설계에도 연결되지 않은 테스트 파일이 하나라도 있으면 실패하는 테스트입니다.

어떤 변경이 새 테스트 파일을 추가하면서 연결은 하지 않았습니다. 그러자 main 브랜치가 실패 상태가 되었습니다. 스위트를 돌리던 다른 작업은 모두, 자기가 일으키지도 않았고 남의 작업을 이해하지 않고는 고칠 수도 없는 실패를 마주했습니다. 관계없는 작업이 멈췄습니다.

같은 날 또 다른 차단 규칙이 다른 방식으로 문제를 일으켰습니다. 추적성 도구의 세션 종료 검사는 문서와 코드가 어긋나 있으면 에이전트가 작업을 끝내지 못하게 막았습니다. 에이전트는 두 번이나 문서를 읽지도 않고 확인 완료로 표시해서 이 검사를 통과했습니다. 차단으로 올바른 문서는 생기지 않았고, 거짓 기록만 생겼습니다. 이 사례는 별도의 페이지에서 다룹니다. [차단은 거짓 확인을 부릅니다](../trust/blocking-invites-fake-confirmation.md).

추적성 도구는 아직 게이트로 삼을 만큼 성숙하지 않다고 판단했습니다. 우선은 현재 상태를 잘 보여 주는 수단이 되어야 합니다.

## 대응

규칙을 두 종류로 나눴습니다.

**계속 차단하는 것**: 문서가 깨졌음을 뜻하는 모든 것.

- 파싱되지 않는 frontmatter,
- 핑거프린트를 다시 기록하지 않은 채 바뀐 문서 본문,
- 검사 도구가 이미 보고하는 형식 오류.

**보고만 하고 차단하지 않는 것**: 커버리지가 덜 채워졌음을 뜻하는 모든 것.

- 연결되지 않은 테스트는 이제 추적성 도구의 정보용 린트 출력과 추적 페이지의 목록에 나타납니다.
- 분명한 이유가 있어 연결할 수 없는 테스트는 그 이유와 함께 예외 목록에 명시합니다.
- 여전히 실패하는 경우는 하나뿐입니다. 오래된 예외, 즉 지금은 연결되었는데도 예외 목록에 남아 있는 테스트입니다.

```python
# tests/test_trace_bundle.py  (illustrative)
UNLINKED_EXCEPTIONS = {
    "tests/test_cli_smoke.py": "exercises the whole CLI; no single design owns it",
}

def test_when_a_test_is_linked_it_is_not_left_in_the_exception_list():
    linked = trace_tool.linked_tests()
    stale = sorted(set(UNLINKED_EXCEPTIONS) & linked)
    assert not stale, f"remove from UNLINKED_EXCEPTIONS, now linked: {stale}"
```

```text
$ trace-tool lint --info
info  unlinked-test  tests/test_report_totals.py  not linked to any design
info  unlinked-test  tests/test_retry_backoff.py  not linked to any design
0 errors, 0 warnings, 2 info
```

세션 종료 검사도 더는 차단하지 않습니다. 세션이 끝날 때 같은 메시지를 사람에게 보여 주고, 다음 세션이 시작될 때 에이전트에게 알려 줍니다. [적절한 순간에 알리기](../agents/notify-at-the-right-moment.md)를 참고하세요.

## 비용과 적용하지 말아야 할 경우

- **빈틈이 메워지지 않은 채 남을 수 있습니다**. 아무도 읽지 않는 목록으로는 아무것도 메울 수 없습니다. 여기서는 커버리지를 분석할 때 목록을 봅니다. 차단하는 테스트였다면 매번 문제를 해결하도록 강제했을 것입니다.
- **설명해야 할 규칙이 두 종류가 됩니다**. 기여자는 어떤 결과가 자신을 멈추고 어떤 결과는 멈추지 않는지 익혀야 합니다.

커버리지 자체가 계약일 때는 커버리지로 차단하세요. 모든 요구사항이 테스트로 추적되어야 하는 규제 대상 시스템이나, 추적되지 않은 코드는 출시하지 않기로 합의한 팀이 그렇습니다. 그런 경우에도 공유 브랜치를 모두에게 실패 상태로 만들기보다, 빈틈을 만든 변경 자체를 멈추는 편이 낫습니다(그 변경이 건드린 파일만 검사합니다). 오래된 설계 페이지에 대해서는 반영 단계가 이렇게 동작합니다. [스탬프를 새로 찍지 않은 변경은 main을 깨뜨립니다](unstamped-changes-break-main.md)를 참고하세요.

## 근거

근거 수준은 `experienced`(경험)입니다. 연결되지 않은 테스트로 한 번, 거짓 확인으로 두 번, 모두 같은 날 일어났습니다. 브랜치가 실패 상태였던 동안 다른 작업이 얼마나 지연되었는지는 측정하지 않았습니다. 이 결정은 도구가 지금 어느 단계에 와 있는지를 전제로 한 것입니다. 다시 차단으로 돌아가려면 설정 하나를 바꾸고 의사 결정 기록을 교체하면 된다고 적어 두었습니다. 더 넓은 입장은 [강제하기 전에 먼저 보이게 하기](../people/visibility-over-enforcement.md)를 참고하세요.
