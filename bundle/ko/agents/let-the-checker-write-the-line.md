---
type: Practice
title: 검사 도구가 추가할 줄을 정확히 출력하게 하기
description: OKF 페이지를 쓰는 에이전트는 인덱스 줄을 빠뜨리고, 정해 둔 타입 어휘에 없는 타입 이름을 쓰고, 상대 경로를 잘못된 기준으로 썼습니다. 검사 도구가 빠진 줄을 직접 출력하게 했으므로, 고칠 때는 판단할 필요 없이 복사하면 됩니다.
tags: [agents, checks, index]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/let-the-checker-write-the-line.md
x-okfbp-source-sha256: "98bf522170edc9b56c7b0555080314d8f5ddd86eb261d8ae9081bd225e6d9404"
---

# 검사 도구가 추가할 줄을 정확히 출력하게 하기

에이전트가 OKF 페이지의 형태를 틀렸을 때 가장 확실한 해결책은, 고친 줄을 그대로 출력하는 검사 도구입니다. 문서에 적은 규칙은 정작 필요한 순간에 읽히지 않을 때가 있습니다. 검사 도구의 출력은 실수가 일어난 바로 그 순간에 에이전트의 눈앞에 나타납니다.

## 있었던 일

페이지의 상당수는 에이전트가 씁니다. 에이전트가 OKF 형태에서 저지른 실수는 작았고, 같은 실수가 반복되었습니다.

- **빠진 인덱스 줄**. 페이지는 썼지만 어느 `index.md`에도 올리지 않아서, 그 페이지로 가는 경로가 없었습니다.
- **타입 어휘에 없는 타입 이름**. 명세는 어떤 `type` 값이든 허용합니다(OKF v0.3 §4.1). 짧은 고정 목록을 정해 두고 쓰는데, 에이전트가 목록에 없는 값을 썼습니다.
- **잘못된 기준의 상대 경로**. 경로 필드를 페이지가 있는 디렉터리가 아니라 번들 루트 기준으로 썼습니다.

세 번째 실수는 특히 저지르기 쉽습니다. `/`로 시작하지 않는 경로는 그 경로가 적힌 파일의 디렉터리를 기준으로 해석되고, `/`로 시작하는 경로는 번들 루트를 기준으로 해석됩니다(OKF v0.3 §6). v0.2에서는 경로 필드에 적힌 맨 경로를 번들 루트 기준으로 읽었으므로, 예전 예제를 보면 잘못된 습관이 들기 쉽습니다(OKF v0.3 §13.1).

문서에 적은 규칙만으로는 이런 실수를 막지 못했습니다. 에이전트가 모든 상황에서 모든 규칙을 읽지는 않기 때문입니다.

## 대응

검사마다 무엇이 잘못되었는지뿐 아니라 무엇을 써야 하는지도 출력하게 했습니다.

어느 인덱스에도 올라 있지 않은 페이지가 있으면, 검사 도구는 페이지에서 번들 루트 쪽으로 올라가며 처음 만나는 `index.md`를 고릅니다. 그리고 그 페이지의 `title`과 `description`으로 인덱스 형식(OKF v0.3 §8)에 맞는 줄을 만들어 출력합니다.

```text
unreachable: guides/rotate-keys.md is not listed in any index.
  add this line to guides/index.md:
  * [Rotate signing keys](rotate-keys.md) - Replace the signing key and revoke the old one without downtime.
```

`superseded_by`를 잘못된 기준으로 썼다면, 페이지의 디렉터리를 기준으로 고쳐 쓴 경로를 출력합니다(`superseded_by`는 경로 필드입니다. OKF v0.3 §6.2).

```text
superseded_by: decisions/0042-queue.md points to "decisions/0057-queue.md",
  which resolves to decisions/decisions/0057-queue.md (not found).
  write: superseded_by: 0057-queue.md
```

타입 어휘에 없는 타입이면 검사를 실패시키고, 허용되는 값의 목록을 보여 줍니다. 새 타입을 일부러 쓴 것이라면 어디에 추가해야 하는지도 알려 줍니다.

작성자에게 이런 검사를 통과하는 방법을 알려 주는 짧은 참조 페이지가 있는데, 이 페이지는 검사 도구의 메시지와 내용이 같은 표입니다. 그래서 두 곳이 서로 다른 내용을 가르칠 수 없습니다.

## 비용과 도움이 되지 않는 경우

검사 도구는 줄을 직접 쓸 수 있을 만큼 정보를 갖고 있어야 합니다. 인덱스 줄을 출력하려면 모든 페이지에 `title`과 `description`이 있어야 하는데, 두 키를 모두 필수로 정해 두었기 때문에 가능한 일입니다([세 키를 필수로 하기](../frontmatter/require-three-keys.md) 참고).

이 방법은 고치는 방법이 기계적일 때만 도움이 됩니다. 검사 도구는 인덱스 줄을 출력할 수는 있지만 좋은 `description`을 쓸 수는 없습니다. 좋은 설명을 쓰려면 여전히 누군가 페이지를 읽어야 합니다([설명은 페이지를 읽고 쓰기](../frontmatter/write-descriptions-by-reading.md) 참고). 출력된 수정안이 결정을 대신하게 두지 마세요. 옳은 답이 페이지의 의미에 따라 달라진다면, 검사 도구는 무엇이 잘못되었는지만 알리고 거기서 멈춰야 합니다.

인덱스 검사 전체에도 같은 원칙이 적용됩니다. [모든 개념이 인덱스에서 닿도록 하기](../index-and-log/every-concept-reachable-from-an-index.md)를 참고하세요.

## 근거

근거 수준은 `experienced`(경험)입니다. 에이전트가 페이지를 쓰는 동안 실수가 일어났고, 그에 대응해 수정안을 출력하는 기능을 만들었습니다. 도입 전후의 실수 횟수는 집계하지 않았으므로, 출력된 줄이 실수를 얼마나 줄였는지는 말할 수 없습니다.
