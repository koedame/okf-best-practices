---
type: Practice
title: 도구가 소유한 모든 것을 x- 키 아래에 두세요
description: 도구의 데이터는 x-<producer>- 키에 두고, 표준 키는 명세에 정의된 뜻으로만 쓰세요. 그러면 어떤 OKF 소비자든 페이지를 읽을 수 있고, 앞으로 나올 명세 버전과 키가 충돌하지 않습니다.
tags: [extensions, frontmatter, tools]
x-okfbp-nav-title: "도구 데이터는 x- 키에"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /extensions/keep-tool-data-in-extension-keys.md
x-okfbp-source-sha256: "74da101f0e4365f183ec7b400ac070622cbdb038427f1e6a6d181d6f1faab897"
---

# 도구가 소유한 모든 것을 x- 키 아래에 두세요

도구가 자기 데이터를 frontmatter에 쓴다면 모두 `x-<producer>-` 키 아래에 두세요. 표준 키는 명세가 정의한 뜻으로만 쓰세요. 그러면 그 도구를 전혀 모르는 소비자도 모든 페이지를 읽을 수 있고, 앞으로 나올 명세 버전과 키가 충돌하지도 않습니다.

## 명세가 보장하는 것

이 방식이 안전한 근거는 [OKF v0.3](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)의 세 가지 규칙입니다.

- "Future OKF versions will not define keys that start with `x-`."(앞으로의 OKF 버전은 `x-`로 시작하는 키를 정의하지 않습니다.) 생산자는 자기 키를 `x-<producer>-<name>`으로 이름 붙여야 합니다(SHOULD)(§4.1).
- 소비자는 알 수 없는 키를 이유로 개념을 거부해서는 안 됩니다(MUST NOT)(§4.1, §11).
- 기존 파일을 바꾸는 생산자는 자신이 모르는 키를 유지해야 합니다(MUST)(§4.1).

`x-`가 없는 키에는 첫 번째 보장이 적용되지 않습니다. 지금 `owner:`나 `links:`를 만들어 쓰면, 나중 버전이 같은 이름을 다른 뜻으로 정의할 수 있고, 그러면 페이지가 의도와 다른 뜻으로 읽힙니다.

## 대응

추적성 도구는 frontmatter에 많은 정보를 씁니다. 관계 타입이 붙은 문서 사이의 링크, 연결된 각 문서를 마지막으로 확인했을 때의 핑거프린트, 문서가 설명하는 코드 경로, 도구의 문서 형태 버전 등입니다. 도구의 인터페이스에 나열된 키는 수십 개이고, 모두 도구의 접두사로 시작합니다. 그 밖에 도구가 더하는 것은 본문의 마커 주석 하나뿐입니다.

도구가 쓰는 표준 키는 `generated`, `verified`, `status`, `superseded_by` 네 가지뿐이며, 명세에 정의된 뜻으로만 씁니다(§5.2, §5.4).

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

도구의 키는 두 그룹으로 나누고, 그 구분을 문서로 남겼습니다.

- **사람이 쓰는 키**: 관계 타입, 대상, 코드 경로. 사람이 손으로 고칩니다.
- **도구가 쓰는 키**: 핑거프린트, 대상별 확인 시점의 핑거프린트, `generated`, `verified`. 손으로 고치지 않으며, 확인이 이루어지면 도구가 다시 씁니다.

명세에 있는 구분은 아니고, 검토자가 diff만 보고도 사람이 의미를 바꾼 것인지 도구가 확인을 기록한 것인지 알 수 있도록 직접 정했습니다.

## 같은 리포지토리의 대조 사례

모든 페이지가 이 방식을 따르는 것은 아닙니다. 참조 카드 약 1,000장으로 된 라이브러리는 `id`, `name` 같은 일반 키를 씁니다. OKF를 도입하기 전에 만든 카드이며, 전용 스크립트가 읽습니다. 공식 유효성 검사 도구는 카드마다 정보 수준의 항목을 하나씩, 모두 약 1,000건 보고하며, 여기에 일반 키를 쓴 곳 약 7,300군데가 들어 있습니다. 카드의 frontmatter를 다시 쓰면 이를 읽는 스크립트가 깨질 위험이 있고, 그 위험을 감수할 만큼 얻는 것이 없다고 판단해 그대로 두었습니다([이미 있는 frontmatter 위에 OKF 키를 얹습니다](../frontmatter/add-keys-without-breaking-existing-ones.md)). 유효한 OKF이지만, 앞으로 나올 버전과 충돌할 수 있는 바로 그런 키이기도 합니다.

## 비용과 적용하지 말아야 할 경우

- 키가 길어집니다. `x-acme-relations`는 `relations`보다 입력하기 번거롭습니다.
- 범용 도구는 확장 키를 읽기는 하지만 그 뜻은 모릅니다. 번들 그래프를 그리는 뷰어는 `x-acme-relations`로는 엣지를 그리지 않습니다. 그 도구를 쓰지 않는 독자에게도 중요한 관계라면 본문에도 일반 링크로 쓰세요. [범용 도구는 확장 키를 무시합니다](../limits/generic-tools-ignore-your-extensions.md)를 참고하세요.
- 생산자 이름은 여전히 잘 골라야 합니다. [확장 접두사를 바꾸려면 모든 페이지와 모든 도구를 고쳐 써야 합니다](choose-your-prefix-early.md)를 참고하세요.

원하는 뜻의 표준 키가 이미 있다면 확장 키를 만들지 말고 표준 키를 쓰세요. `status: deprecated`가 있으니 `x-acme-deprecated: true`는 쓰지 않습니다(§5.4).

다른 스크립트가 읽는 일반 키가 frontmatter에 이미 있다면, OKF를 도입하려고 이름을 바꿀 필요는 없습니다. 그대로 두고, 새로 만드는 키에만 `x-`를 붙이세요.

## 근거

근거 수준은 `reasoned`(추론)입니다. 측정이 아니라 명세에서 이끌어 낸 논증입니다. 처음부터 도구를 이렇게 설계했으므로 비교할 "이전" 상태가 없습니다. `x-` 키의 충돌 위험은 명세가 배제하고 있고, 일반 키가 실제로 충돌한 일은 아직 없습니다. 키 개수는 인터페이스 목록에서 가져왔습니다.

참조 카드에 관한 수치는 측정한 값입니다. 보관하는 모든 번들에 공식 유효성 검사 도구를 한 번 돌렸습니다. 도구가 쓰는 번들(약 3,400페이지)에서는 일반 키에 관한 항목이 하나도 나오지 않았습니다. 카드에서는 카드마다 항목이 하나씩, 약 1,000건 나왔고, 일반 키 이름 8개를 약 7,300군데에서 쓰고 있었습니다. 그 이름 가운데 지금 명세가 정의하는 최상위 키는 없지만, 그중 하나인 `id`는 이미 `sources` 항목 안에서 쓰입니다(OKF v0.3 §5.1). 이 수치는 번들의 현재 상태일 뿐, 앞으로 나올 버전이 무엇을 할 수 있는지에 관한 핵심 주장의 근거는 되지 않습니다.
