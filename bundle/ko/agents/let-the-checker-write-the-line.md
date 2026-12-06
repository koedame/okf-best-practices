---
type: Practice
title: 검사 도구가 추가할 줄을 정확히 출력하게 하기
description: OKF 페이지를 쓰는 에이전트는 인덱스 줄을 빠뜨리고, 우리 어휘에 없는 타입 이름을 쓰고, 잘못된 기준에서 상대 경로를 썼습니다. 우리 검사 도구는 빠진 줄을 직접 출력하므로, 고치는 일은 판단이 아니라 복사입니다.
tags: [agents, checks, index]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/let-the-checker-write-the-line.md
x-okfbp-source-sha256: "98bf522170edc9b56c7b0555080314d8f5ddd86eb261d8ae9081bd225e6d9404"
---

# 검사 도구가 추가할 줄을 정확히 출력하게 하기

에이전트가 OKF 페이지의 형태를 틀렸을 때 가장 믿을 만한 해결책은 고친 줄을 출력하는 검사 도구입니다. 문서에 적은 규칙은 필요한 순간에 읽히지 않을 때가 있습니다. 검사 도구의 출력은 실수가 일어난 바로 그 순간에 에이전트 앞에 있습니다.

## 있었던 일

우리 페이지의 상당수는 에이전트가 씁니다. OKF 형태에서 에이전트가 한 실수는 작고 반복적이었습니다.

- **빠진 인덱스 줄.** 페이지는 썼지만 어떤 `index.md`에도 올라 있지 않아 거기로 이어지는 길이 없었습니다.
- **우리 어휘에 없는 타입 이름.** 명세는 어떤 `type` 값도 받아들입니다(OKF v0.3 §4.1). 우리는 짧은 고정 목록을 쓰는데, 에이전트가 그 밖의 값을 썼습니다.
- **잘못된 기준의 상대 경로.** 경로 필드를 페이지 자신의 디렉터리가 아니라 번들 루트 기준으로 썼습니다.

세 번째는 틀리기 쉽습니다. `/`로 시작하지 않는 경로는 그것이 들어 있는 파일의 디렉터리에서 해석되고, `/`로 시작하는 경로는 번들 루트에서 해석됩니다(OKF v0.3 §6). v0.2에서는 경로 필드의 맨 경로를 번들 루트에서 읽었으므로, 옛 예제가 잘못된 습관을 가르칩니다(OKF v0.3 §13.1).

문서에 적은 규칙만으로는 이런 실수를 막지 못했습니다. 에이전트는 모든 상황에서 모든 규칙을 읽지 않습니다.

## 한 일

검사마다 무엇이 잘못인지만이 아니라 무엇을 써야 하는지를 출력하게 했습니다.

어떤 인덱스에도 올라 있지 않은 페이지에 대해서는, 검사 도구가 페이지에서 번들 루트 쪽으로 올라가며 처음 만나는 `index.md`를 고르고, 인덱스 형식(OKF v0.3 §8)에 맞는 줄을 그 페이지 자신의 `title`과 `description`으로 만들어 출력합니다.

```text
unreachable: guides/rotate-keys.md is not listed in any index.
  add this line to guides/index.md:
  * [Rotate signing keys](rotate-keys.md) - Replace the signing key and revoke the old one without downtime.
```

잘못된 기준으로 쓴 `superseded_by`에 대해서는 페이지의 디렉터리 기준으로 써야 할 경로를 출력합니다(`superseded_by`는 경로 필드입니다, OKF v0.3 §6.2).

```text
superseded_by: decisions/0042-queue.md points to "decisions/0057-queue.md",
  which resolves to decisions/decisions/0057-queue.md (not found).
  write: superseded_by: 0057-queue.md
```

어휘에 없는 타입에 대해서는 실패하면서, 허용되는 값의 목록과, 새 타입이 의도한 것이라면 어디에 추가해야 하는지를 알려 줍니다.

작성자가 이런 검사를 통과하는 방법을 알려 주는 짧은 참조 페이지는 검사 도구의 메시지와 내용이 같은 표입니다. 그래서 둘이 서로 다른 것을 가르칠 수 없습니다.

## 비용, 그리고 도움이 되지 않을 때

검사 도구는 줄을 쓸 수 있을 만큼 알아야 합니다. 인덱스 줄을 출력하려면 모든 페이지에 `title`과 `description`이 있어야 하며, 우리가 둘 다 요구하기 때문에 이것이 가능합니다([세 키를 필수로 하기](../frontmatter/require-three-keys.md) 참고).

고치는 방법이 기계적일 때만 도움이 됩니다. 검사 도구는 인덱스 줄을 출력할 수는 있지만 좋은 `description`을 쓸 수는 없고, 그것은 여전히 누군가 페이지를 읽어야 합니다([설명은 읽고 나서 쓰기](../frontmatter/write-descriptions-by-reading.md) 참고). 출력된 수정안이 결정을 대신하게 두지 마십시오. 옳은 답이 페이지가 무엇을 뜻하는지에 달려 있다면, 검사 도구는 무엇이 잘못인지만 말하고 거기서 멈춰야 합니다.

인덱스 검사 전체에도 같은 생각이 적용됩니다. [모든 개념이 인덱스에서 닿을 수 있게 하기](../index-and-log/every-concept-reachable-from-an-index.md)를 참고하십시오.

## 어떻게 알았나

`experienced`입니다. 에이전트가 페이지를 쓰는 동안 실수가 일어났고, 그에 대응해 출력되는 수정안을 만들었습니다. 실수를 전후로 세어 보지 않았으므로 출력된 줄이 실수를 얼마나 줄였는지는 말할 수 없습니다.
