---
type: Comparison
title: OKF가 일반 Markdown에 더하는 것은 타입, 인덱스, 검사입니다
description: "OKF 페이지는 frontmatter 몇 줄이 붙은 일반 Markdown 페이지입니다. 다른 점은 모든 페이지에 타입이 있고, 디렉터리마다 페이지 목록을 둘 수 있으며, 검사 도구로 이 둘을 강제할 수 있다는 것입니다. 인덱스를 읽는 사람도 검사 도구를 돌리는 사람도 없다면 일반 Markdown으로 충분합니다."
tags: [markdown, index, checks, comparison]
x-okfbp-nav-title: "OKF와 일반 Markdown"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /compare/okf-and-plain-markdown.md
x-okfbp-source-sha256: "9de67c94d1578e1e89636d114326ad4a4be81a6d7a385be147de39a1bb77e4a1"
---

# OKF가 일반 Markdown에 더하는 것은 타입, 인덱스, 검사입니다

OKF는 Markdown을 대체하지 않습니다. 개념은 `type`을 선언하는 YAML frontmatter가 붙은 Markdown 파일입니다 (OKF v0.3 §3.2, §4.1). 일반 Markdown과 비교하면 모든 페이지에 타입이 생기고, 디렉터리마다 인덱스를 둘 수 있고, 이 둘을 기계로 검사할 수 있습니다. 대신 페이지마다 인덱스 한 줄을 관리하고 검사 도구를 계속 돌려야 합니다.

기존 일반 Markdown 페이지 약 360개를 디렉터리별로 OKF로 옮겼고, 그 뒤로 새 페이지는 OKF로 씁니다.

## 일반 Markdown이 더 나은 점

- **부담이 없습니다**. 새 페이지는 그냥 새 파일입니다. 쓸 frontmatter도, 추가할 인덱스 줄도, 통과해야 할 검사도 없습니다.
- **모든 도구가 똑같이 읽습니다**. 렌더러, 위키, 사이트 생성기, 크기 제한은 모두 페이지가 본문으로 시작한다고 가정합니다. 파일을 다른 곳으로 보낼 때 가장 먼저 깨지는 것이 frontmatter입니다 ([frontmatter는 내보내기를 깨뜨립니다](../adopt/frontmatter-breaks-exports.md) 참고).
- **형식이 바뀌지 않습니다**. 쓰는 도중에 Markdown이 바뀔 일은 없습니다. OKF는 1.0 이전이어서 마이너 버전에도 호환성이 손상되는 변경이 들어갈 수 있습니다 (OKF v0.3 §12). [업그레이드 두 번에 호환성이 손상되는 변경 네 건](../versions/four-breaking-changes-in-two-upgrades.md)을 참고하세요.
- **검색이 똑같이 동작합니다**. 테스트에서 에이전트는 같은 질문 24개에 일반 페이지와 OKF 형태의 페이지 모두에서 똑같이 잘 답했습니다 ([OKF와 검색](okf-and-search.md) 참고).

한 사람이 관리하는 페이지 몇 개라면 보통은 이 장점이 더 큽니다.

## OKF가 더하는 것

### 페이지마다 붙는 타입

`type`은 명세가 언제나 요구하는 유일한 키입니다 (OKF v0.3 §4.1). 명세는 값을 정해 두지 않으며, 소비자는 모르는 타입도 받아들여야 합니다. 타입 어휘를 작게 직접 정해 두었기 때문에, 도구는 내용을 읽지 않고도 의사 결정 기록과 방법 가이드를 구별합니다. [타입 어휘를 정하기](../frontmatter/fix-the-type-vocabulary.md)를 참고하세요.

### 디렉터리마다 두는 인덱스

`index.md`는 디렉터리의 개념을 한 줄에 하나씩, 그 개념의 설명과 함께 나열합니다 (OKF v0.3 §8). 명세에서는 선택 사항이지만 이 번들에서는 모든 페이지에 `title`과 `description`을 요구합니다. 그래야 인덱스의 각 줄이 쓸모가 있습니다 ([세 키를 필수로 하기](../frontmatter/require-three-keys.md) 참고). 인덱스 하나만 읽으면 파일을 하나하나 열지 않고도 "이 주제에 관해 어떤 페이지가 있나?"에 답할 수 있습니다.

```markdown
# Runbooks

* [Restore the nightly backup](restore-nightly-backup.md) - Steps to restore yesterday's backup to a scratch database and check row counts before switching over.
* [Rotate the API signing key](rotate-signing-key.md) - How to issue a new signing key, run both keys for a day, and retire the old one.
```

### 기계가 검사할 수 있는 것

일반 Markdown에는 검사 도구로 강제할 규칙이 없습니다. 타입과 인덱스가 있으면 강제할 규칙이 몇 가지 생깁니다. 직접 만든 검사 도구는 테스트 스위트에서도, 변경이 반영되기 전에도 돌아가며, 다음과 같은 경우에 실패합니다.

- frontmatter가 없거나, `type`이 정해 둔 어휘에 없는 새 페이지
- 어느 인덱스에서도 닿지 않는 페이지
- 아무것도 가리키지 않는 인덱스 링크

인덱스에서 닿지 않는 페이지가 있으면 문제만 알리지 않고 추가할 줄까지 출력합니다.

```text
docs/runbooks/rotate-signing-key.md: not reachable from any index.
  Add to docs/runbooks/index.md:
  * [Rotate the API signing key](rotate-signing-key.md) - How to issue a new signing key, run both keys for a day, and retire the old one.
```

실제로 가장 크게 달라진 점은 이것이었습니다. 전에는 "새 페이지에는 요약이 필요하고 목록에 올라야 한다"가 기여 가이드에 적힌 한 문장일 뿐이었지만, 지금은 지키지 않으면 테스트가 실패합니다. [모든 개념이 인덱스에서 닿도록 하기](../index-and-log/every-concept-reachable-from-an-index.md)를 참고하세요.

## 조금씩 옮길 수 있습니다

frontmatter가 없거나 `type`이 없는 `.md` 파일은 개념이 아닙니다. 소비자는 이런 파일을 건너뛰며, 적합성에도 영향을 주지 않습니다 (OKF v0.3 §3.2). 그래서 옮긴 페이지와 옮기지 않은 페이지가 한 번들에 함께 있을 수 있고, 디렉터리 하나씩 변환할 수 있습니다. [섞인 번들도 유효합니다](../adopt/mixed-bundles-are-valid.md)를 참고하세요. 페이지 약 360개는 옮기기로 정한 지 엿새 뒤 오후 한나절에 변환했습니다. 99%는 약 2시간 반 안에 끝났고, 작업 세션 여러 개가 저마다 맡은 디렉터리에서 동시에 돌았습니다. 마지막 디렉터리가 끝날 때까지 변환한 페이지와 변환하지 않은 페이지가 나란히 있었지만, 아무것도 깨지지 않았습니다.

## 드는 비용

- **페이지마다 인덱스 한 줄을 계속 관리해야 합니다**. 페이지를 추가하거나 삭제할 때마다 인덱스가 바뀝니다. 문서 인덱스 두 개는 이전을 마쳤을 때 약 180줄과 220줄이었는데, 열흘 뒤 약 225줄과 230줄이 되었고, 참조 카드 약 1,000장을 나열하는 하나는 약 1,000줄입니다. [인덱스는 커집니다](../index-and-log/indexes-grow.md)를 참고하세요.
- **검사 도구를 계속 돌리고, 빠르게 유지해야 합니다**. 페이지가 약 1,700개일 때 처음 만든 검사 도구는 한 번 돌리는 데 4.0~4.9초가 걸렸습니다. [검사 도구를 빠르게 만들기](../checks/make-the-checker-fast.md)를 참고하세요.
- **주변 도구가 깨집니다**. 진입 페이지 하나에 걸어 둔 크기 검사는 frontmatter까지 줄 수로 세었기 때문에, frontmatter를 추가하자 실패했습니다. 위키로 보내는 페이지는 그대로 두면 frontmatter가 텍스트로 드러났을 것이라서 전송 도구부터 바꾸었습니다. 두 경우 모두 고친 것은 번들이 아니라 번들 주변의 도구였습니다([OKF와 위키](okf-and-a-wiki.md) 참고).
- **검색으로 이미 찾을 수 있는 질문에서는 답의 정확도가 오르지 않았습니다**.

## 일반 Markdown을 계속 써도 되는 경우

인덱스를 읽는 사람도, 검사 도구를 돌리는 사람도 없거나, 페이지가 적어서 디렉터리 목록만 보아도 무엇이 있는지 알 수 있다면 일반 Markdown을 계속 쓰세요. "모든 페이지가 목록에 올라 있고 요약이 있다" 같은 규칙을 기억이 아니라 테스트로 강제하고 싶다면 OKF로 옮기세요.

## 근거

근거 수준은 `experienced`(경험)이며, 일부 수치는 집계했습니다. 페이지 수, 이전에 걸린 시간, 인덱스의 줄 수는 이력에서 측정했습니다. 같은 날 다른 디렉터리의 페이지 약 1,100개에도 frontmatter를 추가했는데, 대부분 참조 카드이며 "약 360개"에는 들어 있지 않습니다. 위에 나열한 경우에 검사 도구가 실패하는지는 검사 도구 자체의 테스트로 확인합니다. 검사 도구가 실제 변경을 몇 번 막았는지는 말할 수 없습니다. 보관 중인 이틀 치 테스트 로그에서 번들 검사의 실패는 모두 갱신이 필요한 재확인용 핑거프린트였고, frontmatter 누락, 알 수 없는 타입, 닿지 않는 페이지, 끊어진 링크는 하나도 없었습니다. 도입 전후로 독자가 걸린 시간이나 원하는 페이지를 찾은 비율은 측정하지 않았습니다.
