---
type: Comparison
title: OKF가 일반 Markdown에 더하는 것은 타입, 인덱스, 검사입니다
description: "OKF 페이지는 frontmatter 몇 줄이 붙은 일반 Markdown 페이지입니다. 다른 점은 모든 페이지에 타입이 있고, 디렉터리마다 페이지 목록을 둘 수 있으며, 검사 도구로 이 둘을 강제할 수 있다는 것입니다. 인덱스를 읽는 사람도 검사 도구를 돌리는 사람도 없다면 일반 Markdown으로 충분합니다."
tags: [markdown, index, checks, comparison]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /compare/okf-and-plain-markdown.md
x-okfbp-source-sha256: "ca641dc02149d8b4581d0d987020182014de2b5e76eefa112f9eb1e1e72e967f"
---

# OKF가 일반 Markdown에 더하는 것은 타입, 인덱스, 검사입니다

OKF는 Markdown을 대체하지 않습니다. 개념은 `type`을 선언하는 YAML frontmatter가 붙은 Markdown 파일입니다 (OKF v0.3 §3.2, §4.1). 일반 Markdown과 비교해 얻는 것은 모든 페이지의 타입, 디렉터리마다 두는 인덱스, 그리고 이 둘을 기계로 검사할 수 있다는 점입니다. 드는 비용은 페이지마다 인덱스 한 줄과, 계속 돌려야 하는 검사 도구입니다.

기존 일반 Markdown 페이지 약 360개를 디렉터리 하나씩 OKF로 옮겼고, 그 뒤로 새 페이지는 OKF로 씁니다.

## 일반 Markdown이 더 나은 점

- **부담이 없습니다**. 새 페이지는 그냥 새 파일입니다. 쓸 frontmatter도, 추가할 인덱스 줄도, 통과해야 할 검사도 없습니다.
- **모든 도구가 똑같이 읽습니다**. 렌더러, 위키, 사이트 생성기, 크기 제한은 모두 페이지가 본문으로 시작한다고 가정합니다. 파일을 다른 곳으로 보낼 때 가장 먼저 깨지는 것이 frontmatter입니다 ([frontmatter는 내보내기를 깨뜨립니다](../adopt/frontmatter-breaks-exports.md) 참고).
- **형식이 바뀌지 않습니다**. 쓰는 도중에 Markdown이 바뀔 일은 없습니다. OKF는 1.0 이전이어서 마이너 버전에도 호환성이 손상되는 변경이 들어갈 수 있습니다 (OKF v0.3 §12). [업그레이드 두 번에 호환성이 손상되는 변경 네 건](../versions/four-breaking-changes-in-two-upgrades.md)을 참고하세요.
- **검색이 똑같이 동작합니다**. 테스트에서 에이전트는 같은 질문 24개에 일반 페이지와 OKF 형태의 페이지 모두에서 똑같이 잘 답했습니다 ([OKF와 검색](okf-and-search.md) 참고).

한 사람이 관리하는 페이지 몇 개라면 보통은 이 장점이 더 큽니다.

## OKF가 더하는 것

### 모든 페이지의 타입

`type`은 명세가 언제나 요구하는 유일한 키입니다 (OKF v0.3 §4.1). 명세는 값을 정해 두지 않으며, 소비자는 모르는 타입도 받아들여야 합니다. 작은 어휘를 직접 정해 두었기 때문에, 도구는 의사 결정 기록과 방법 가이드를 내용을 읽지 않고도 구별합니다. [타입 어휘를 정하기](../frontmatter/fix-the-type-vocabulary.md)를 참고하세요.

### 디렉터리마다 두는 인덱스

`index.md`는 디렉터리의 개념을 한 줄에 하나씩, 그 개념의 설명과 함께 나열합니다 (OKF v0.3 §8). 명세에서는 선택 사항이지만 이 번들에서는 모든 페이지에 `title`과 `description`을 요구합니다. 그래야 인덱스의 각 줄이 쓸모가 있습니다 ([세 키를 필수로 하기](../frontmatter/require-three-keys.md) 참고). 인덱스 하나만 읽으면 파일을 하나하나 열지 않고도 "이 주제에 관해 어떤 페이지가 있나?"에 답할 수 있습니다.

```markdown
# Runbooks

* [Restore the nightly backup](restore-nightly-backup.md) - Steps to restore yesterday's backup to a scratch database and check row counts before switching over.
* [Rotate the API signing key](rotate-signing-key.md) - How to issue a new signing key, run both keys for a day, and retire the old one.
```

### 기계가 검사할 수 있는 것

일반 Markdown에는 검사 도구로 강제할 규칙이 없습니다. 타입과 인덱스가 있으면 강제할 규칙이 몇 가지 생깁니다. 직접 만든 검사 도구는 테스트 스위트 안에서, 그리고 변경이 반영되기 전에 돌아가며, 다음과 같은 경우에 실패합니다.

- frontmatter가 없거나, `type`이 정해 둔 어휘에 없는 새 페이지
- 어느 인덱스에서도 닿지 않는 페이지
- 아무것도 가리키지 않는 인덱스 링크

인덱스에서 닿지 않는 페이지가 있으면 문제만 알리지 않고 추가할 줄까지 출력합니다.

```text
docs/runbooks/rotate-signing-key.md: not reachable from any index.
  Add to docs/runbooks/index.md:
  * [Rotate the API signing key](rotate-signing-key.md) - How to issue a new signing key, run both keys for a day, and retire the old one.
```

실제로 가장 큰 차이는 이것이었습니다. 전에는 "새 페이지에는 요약이 필요하고 목록에 올라야 한다"가 기여 가이드에 적힌 한 문장이었습니다. 지금은 지키지 않으면 테스트가 실패합니다. [모든 개념이 인덱스에서 닿도록 하기](../index-and-log/every-concept-reachable-from-an-index.md)를 참고하세요.

## 조금씩 옮길 수 있습니다

frontmatter가 없거나 `type`이 없는 `.md` 파일은 개념이 아닙니다. 소비자는 이런 파일을 건너뛰며, 적합성에도 영향을 주지 않습니다 (OKF v0.3 §3.2). 그래서 옮긴 페이지와 옮기지 않은 페이지가 한 번들에 함께 있을 수 있고, 디렉터리 하나씩 변환할 수 있습니다. [섞인 번들도 유효합니다](../adopt/mixed-bundles-are-valid.md)를 참고하세요. 페이지 약 360개를 일주일 안에 변환했고, 설명을 쓰려고 페이지를 하나하나 읽었습니다.

## 드는 비용

- **페이지마다 인덱스 한 줄을 계속 관리해야 합니다**. 페이지를 추가하거나 삭제할 때마다 인덱스가 바뀝니다. 인덱스 두 개는 약 220줄과 230줄까지 커졌고, 참조 카드 약 1,000장을 나열하는 하나는 약 1,000줄입니다. [인덱스는 커집니다](../index-and-log/indexes-grow.md)를 참고하세요.
- **검사 도구를 계속 돌리고, 빠르게 유지해야 합니다**. 페이지가 약 1,700개일 때 처음 만든 검사 도구는 한 번 돌리는 데 4초 넘게 걸렸고, 그것이 수백 번 호출되었습니다. [검사 도구를 빠르게 만들기](../checks/make-the-checker-fast.md)를 참고하세요.
- **주변 도구가 깨집니다**. 줄 수를 계산하는 크기 검사는 frontmatter가 추가되자 한 번 실패했고, 위키로 보낸 페이지에는 frontmatter가 텍스트로 나타났습니다. 둘 다 번들 주변의 도구를 고쳐야 했습니다.
- **검색으로 이미 찾을 수 있는 질문에서는 답의 정확도가 오르지 않았습니다**.

## 일반 Markdown을 계속 써도 되는 경우

인덱스를 읽는 사람도, 검사 도구를 돌리는 사람도 없거나, 페이지가 적어서 디렉터리 목록만 보아도 무엇이 있는지 알 수 있다면 일반 Markdown을 계속 쓰세요. "모든 페이지가 목록에 올라 있고 요약이 있다" 같은 규칙을 기억이 아니라 테스트로 강제하고 싶다면 OKF로 옮기세요.

## 근거

근거 수준은 `experienced`(경험)입니다. 페이지 약 360개를 옮긴 뒤로 모든 변경에 검사 도구를 돌렸습니다. 인덱스의 줄 수는 측정한 값입니다. 도입 전후로 독자가 걸린 시간이나 원하는 페이지를 찾은 비율은 측정하지 않았습니다.
