---
type: Practice
title: 도구가 소유한 모든 것을 x- 키 아래에 두세요
description: 도구의 데이터는 x-<producer>- 키에 두고, 표준 키는 명세에서 그 키가 뜻하는 것에만 쓰세요. 그러면 어떤 OKF 소비자도 여러분의 페이지를 읽을 수 있고, 앞으로의 명세 버전이 여러분의 키와 충돌할 수 없습니다.
tags: [extensions, frontmatter, tools]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /extensions/keep-tool-data-in-extension-keys.md
x-okfbp-source-sha256: "5b68b1085bf58866d261dd0b6d1c99ad3dd4bf804f3b3597864c784fbb4743fd"
---

# 도구가 소유한 모든 것을 x- 키 아래에 두세요

도구가 자기 데이터를 frontmatter에 쓴다면 모두 `x-<producer>-` 키 아래에 두세요. 표준 키는 명세가 정의한 뜻으로만 쓰세요. 그러면 여러분의 도구를 한 번도 들어 보지 못한 소비자도 모든 페이지를 읽을 수 있고, 여러분의 키가 앞으로의 명세 버전과 충돌할 수도 없습니다.

## 명세가 보장하는 것

이 방식이 안전한 것은 세 가지 규칙 덕분입니다(모두 [OKF v0.3](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)의 규칙).

- "Future OKF versions will not define keys that start with `x-`."(앞으로의 OKF 버전은 `x-`로 시작하는 키를 정의하지 않습니다.) 생산자는 자기 키를 `x-<producer>-<name>`으로 이름 붙여야 합니다(SHOULD)(§4.1).
- 소비자는 알 수 없는 키를 이유로 개념을 거부해서는 안 됩니다(MUST NOT)(§4.1, §11).
- 기존 파일을 바꾸는 생산자는 자신이 모르는 키를 유지해야 합니다(MUST)(§4.1).

`x-`가 없는 키에는 첫 번째 보장이 전혀 없습니다. 오늘 `owner:`나 `links:`를 만들어 쓰면, 나중 버전이 같은 이름을 다른 뜻으로 정의할 수 있고, 그러면 여러분의 페이지는 의도하지 않은 것을 말하게 됩니다.

## 우리가 한 일

우리 추적성 도구는 frontmatter를 많이 씁니다. 관계 타입이 있는 문서 사이의 링크, 연결된 각 문서가 마지막으로 확인된 시점의 핑거프린트, 문서가 설명하는 코드 경로, 도구의 문서 형태 버전이 그렇습니다. 도구의 인터페이스에는 수십 개의 키가 나열되어 있습니다. 그 모두가 도구의 접두사로 시작합니다. 도구가 그 밖에 더하는 것은 본문의 마커 주석 하나뿐입니다.

표준 키 가운데 도구가 쓰는 것은 `generated`, `verified`, `status`, `superseded_by`의 네 가지뿐이며, 명세에서의 뜻 그대로만 씁니다(§5.2, §5.4).

```yaml
---
type: Module
title: Export pipeline
description: Turns stored records into the nightly export files.
status: stable
generated:
  by: team:acme
x-acme-paths: [src/export/]
x-acme-relations:
  - type: implements
    target: REQ-0012
    checked_fingerprint: 9b2e41c07d5a3f18
x-acme-fingerprint: 4c7d0e9a12b3f655
x-acme-shape-version: "3"
---
```

도구의 키를 두 그룹으로 나누고 그 구분을 적어 두었습니다.

- **사람이 쓰는 키**: 관계 타입, 대상, 코드 경로. 사람이 손으로 고칩니다.
- **도구가 쓰는 키**: 핑거프린트, 각 대상의 확인된 핑거프린트, `generated`, `verified`. 아무도 손으로 고치지 않으며, 무언가 확인되면 도구가 다시 씁니다.

이 구분은 명세에 없습니다. 검토자가 diff를 보고 사람이 의미를 바꾼 것인지 도구가 확인을 기록한 것인지 알 수 있도록 만든 것입니다.

## 같은 리포지토리의 대조 사례

우리 페이지가 모두 이 방식을 따르는 것은 아닙니다. 약 1,000장의 참조 카드 라이브러리는 `id`, `name` 같은 일반 키를 씁니다. OKF를 도입하기 전에 쓴 것이며 전용 스크립트가 읽습니다. 공식 유효성 검사 도구는 이 키 하나하나를 정보성 발견 사항으로 보고합니다(약 1,100건). 카드의 frontmatter를 다시 쓰는 것이 그것을 읽는 스크립트를 위험에 빠뜨릴 만큼의 가치는 없다고 보아 그대로 두었습니다([이미 있는 frontmatter 위에 OKF 키를 얹습니다](../frontmatter/add-keys-without-breaking-existing-ones.md)). 유효한 OKF입니다. 그러나 앞으로의 버전이 충돌할 수 있는 바로 그런 키이기도 합니다.

## 비용과 하지 말아야 할 때

- 키가 길어집니다. `x-acme-relations`는 `relations`보다 입력하기 불편합니다.
- 범용 도구는 여러분의 키를 보지만 이해하지는 못합니다. 번들 그래프를 그리는 뷰어는 `x-acme-relations`에서 엣지를 그리지 않습니다. 여러분의 도구를 쓰지 않는 독자에게 중요한 관계라면 본문에도 일반 링크로 쓰세요. [범용 도구는 확장 키를 무시합니다](../limits/generic-tools-ignore-your-extensions.md)를 참고하세요.
- 생산자 이름을 잘 고르는 일은 여전히 필요합니다. [확장 접두사를 바꾸려면 모든 페이지와 모든 도구를 고쳐 써야 합니다](choose-your-prefix-early.md)를 참고하세요.

표준 키가 이미 원하는 뜻을 갖고 있다면 확장을 만들지 말고 그것을 쓰세요. `status: deprecated`가 있는데 `x-acme-deprecated: true`를 쓰지 마세요(§5.4).

다른 스크립트가 읽는 일반 키가 이미 frontmatter에 있다면, OKF를 도입하기 위해 이름을 바꿀 필요는 없습니다. 그대로 두고, 새로 만드는 것에는 `x-`를 쓰세요.

## 근거

이것은 측정이 아니라 명세에서 이끌어 낸 논증입니다. 처음부터 도구를 이렇게 설계했으므로 비교할 "이전"이 없습니다. 충돌의 위험은 명세가 `x-` 키에 대해서는 배제하고 있으며, 우리는 일반 키와의 충돌이 일어나는 것을 본 적이 없습니다. 키 개수와 참조 카드 수는 우리 인터페이스 목록과 유효성 검사 도구를 한 번 돌린 결과에서 가져왔습니다.
