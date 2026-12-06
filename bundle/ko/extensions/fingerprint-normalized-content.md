---
type: Practice
title: 원본 파일이 아니라 정규화한 내용의 핑거프린트를 만드세요
description: 페이지의 핑거프린트는 type, title, description과 정규화한 본문으로 만들어, 공백, 줄바꿈, 링크 수정, 생성된 절이 변경으로 취급되지 않게 하세요. 원본 파일 해시를 쓰면 의미가 바뀌지 않은 편집에도 표시가 붙고, 다운스트림 페이지가 모두 오래된 것처럼 보입니다.
tags: [extensions, fingerprints, staleness]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /extensions/fingerprint-normalized-content.md
x-okfbp-source-sha256: "ebe09b030338831b0d7fbeb1671da3c78774997f91e29d0530d57c2952c8df39"
---

# 원본 파일이 아니라 정규화한 내용의 핑거프린트를 만드세요

나중에 페이지가 바뀌었는지 알 수 있도록 핑거프린트를 기록한다면, 의미를 담은 부분을 정규화한 뒤 그 내용으로 만드세요. 원본 파일의 해시는 누군가 줄 끝 공백을 지울 때, Windows 체크아웃이 줄바꿈을 바꿀 때, 도구가 생성된 절을 다시 쓸 때 바뀝니다. 그때마다 그 페이지에 의존하는 모든 페이지를 아무 이유 없이 다시 확인해야 합니다.

## 원본 해시가 만드는 문제

추적성 도구는 문서 사이의 의존성을 기록합니다. 문서 B가 문서 A에 의존하면, B는 A의 핑거프린트를 저장합니다. B가 A와 여전히 맞는다고 누군가 마지막으로 확인했을 때의 값입니다. A의 핑거프린트가 바뀌면 B에 다시 확인하라는 표시가 붙습니다.

A의 원본 바이트로 해시를 만들면, 다음 경우에 모두 B에 표시가 붙습니다.

- A에 빈 줄을 하나 추가함
- 다른 운영 체제에서 체크아웃하며 LF가 CRLF로 바뀜
- 도구가 A의 frontmatter에 `verified`를 기록함
- A 끝의 링크 목록을 다시 생성함
- 누군가 A를 한 글자도 바꾸지 않고 확인함

어느 것도 B가 의존하는 내용을 바꾸지 않습니다.

명세도 `generated.at`에 대해 같은 선을 긋습니다. `generated.at`은 콘텐츠가 마지막으로 의미 있게 바뀐 시점을 나타내며, 공백, 서식, 링크 수정으로는 갱신하지 않습니다([OKF v0.3 §5.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). 핑거프린트도 같은 규칙을 따라야 합니다.

## 대응

핑거프린트는 `type`, `title`, `description`, 정규화한 본문의 네 부분으로 SHA-256을 계산하고, 그 16진수 값의 앞 16자리를 씁니다.

```text
fingerprint(page):
    body = page.body
    body = remove_generated_section(body)      # text between the tool's begin/end markers
    body = body.replace("\r\n", "\n")
    body = strip_trailing_whitespace_on_each_line(body)
    body = collapse_runs_of_blank_lines(body)
    material = join("\n", page.type, page.title, page.description, body)
    return sha256(material).hex()[:16]
```

의도적으로 빼는 것은 다음과 같습니다.

- **그 밖의 frontmatter 키**. 링크, 신뢰 기록, 도구의 관리용 정보는 콘텐츠가 아닙니다. 확인을 기록하는 일이 편집처럼 보여서는 안 됩니다.
- **생성된 절**. 도구는 각 페이지 끝의 마커 주석 두 개 사이에 링크 목록을 씁니다. 이 목록을 다시 생성해도 핑거프린트는 바뀌지 않습니다.
- **줄바꿈과 줄 끝 공백**.

한 번들이 다른 번들을 가리킬 때도 같은 정규화를 적용합니다. 다른 번들의 문서에 대해 저장하는 확인 시점의 핑거프린트도 원본 파일 해시가 아니라 이 핑거프린트입니다. 그래서 다른 번들에서 자기 페이지를 확인하거나 빈 줄을 추가해도 이쪽 페이지에는 표시가 붙지 않습니다.

문서가 설명하는 코드 파일은 CRLF를 LF로 바꾼 뒤 해시를 만듭니다. 그러면 서로 다른 운영 체제에서 같은 커밋을 체크아웃한 두 사람이 같은 해시를 얻습니다.

```yaml
x-acme-relations:
  - type: uses
    target: ../modules/export-pipeline.md
    checked_fingerprint: 4c7d0e9a12b3f655    # fingerprint of the target when last confirmed
```

`checked_fingerprint`가 대상의 현재 핑거프린트와 더 이상 맞지 않으면, 도구는 그 링크를 다시 확인해야 한다고 보고합니다.

## 비용과 적용하지 말아야 할 경우

- **정규화 규칙은 한번 정하면 쉽게 바꿀 수 없습니다**. 바꾸면 저장된 핑거프린트가 한꺼번에 맞지 않게 됩니다. 문서 형태의 일부로 보고 버전을 매기세요([각 문서에 그 문서의 형태 버전을 기록하세요](version-your-document-shape.md)).
- **실제 변경 중 일부를 놓칩니다**. 네 부분에 들어가지 않는 키만 바뀌면 핑거프린트는 그대로입니다. 의도한 동작이지만, 이 점은 감수해야 합니다. 독자에게 의미가 있는 키라면 핑거프린트 계산 대상에 추가하세요.
- **의미 없는 변경이 여전히 변경으로 잡힙니다**. 의미를 바꾸지 않고 문장의 표현만 바꿔도 핑거프린트는 바뀝니다. 도구는 이를 구별하지 못하지만, 편집을 사소한 변경으로 표시하는 사람은 구별할 수 있습니다([실제 변경에 사소한 변경 스탬프를 찍으면 다운스트림 어디에도 그 변경이 드러나지 않습니다](../trust/trivial-stamps-hide-real-changes.md)).

페이지의 핑거프린트에 의존하는 것이 없고 파일이 바뀌었는지만 알고 싶다면, 원본 해시나 버전 관리 시스템 자체의 오브젝트 ID로 충분하고 더 단순합니다.

한 가지 목적에는 핑거프린트 방식을 하나만 두세요. 같은 번들에 같은 일을 하는 방식이 두 개 있었던 적이 있습니다. [핑거프린트 방식 두 개가 같은 일을 하게 되었습니다](../staleness/one-fingerprint-mechanism.md)를 참고하세요.

## 근거

근거 수준은 `reasoned`(추론)입니다. 핑거프린트로 탐지하려던 대상과 명세가 정의하는 의미 있는 변경에서 이끌어 낸 설계 결정입니다. 원본 파일 해시와 비교해 본 적은 없습니다. CRLF는 실제로 겪은 부분이 있습니다. 실제 번들에서 왕복 테스트를 해 보니, 도구가 파일을 쓸 때마다 CRLF 파일을 LF로 바꾸고 있었습니다([건드리지 않은 바이트는 모두 그대로 두고, 실제 번들로 증명하세요](preserve-what-you-did-not-touch.md)).
