---
type: Practice
title: 이미 있는 frontmatter 위에 OKF 키를 얹습니다
description: 도구가 이미 페이지의 frontmatter를 읽고 있다면, 맨 위에 type, title, description을 추가하고 기존 키는 모두 그대로 두십시오. 그 때문에 나오는 유효성 검사 도구의 알림은 받아들이고, 명세가 정의한 키와 충돌할 때만 키 이름을 바꾸십시오.
tags: [frontmatter, migration, extensions]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/add-keys-without-breaking-existing-ones.md
x-okfbp-source-sha256: "d096cd446878fdadb9c72da0a2a3775002a8385c3d3c2ce54429b31890e91f04"
---

# 이미 있는 frontmatter 위에 OKF 키를 얹습니다

이미 frontmatter가 있는 페이지도 그것을 잃지 않고 번들에 들어올 수 있습니다. 기존 페이지 약 1,000개의 맨 위에 키 세 개를 추가하고 다른 것은 바꾸지 않았으므로, 그 페이지들을 읽는 스크립트는 수정 없이 계속 동작했습니다.

## 있었던 일

참조 카드 약 1,000장으로 이루어진 라이브러리가 있었습니다. 각 카드에는 이미 frontmatter가 있었습니다. 식별자, 이름, 카드가 적용되는 상황의 목록, 출처, 그 밖의 몇 가지 필드입니다. 스크립트가 이 키들을 읽어 카드를 검색하고 나열합니다. OKF에 맞추려고 키 이름을 바꾸면 스크립트, 그 테스트, 모든 카드를 한꺼번에 바꿔야 했습니다.

## 우리가 한 일

각 카드의 맨 위에 `type`, `title`, `description`을 넣고, 기존의 모든 줄은 제자리에 두었습니다. `title`은 카드에 이미 있는 이름을 되풀이합니다. 둘이 달라지면 테스트가 실패하므로 이 중복이 어긋날 수는 없습니다.

![세 줄만 추가하고, 기존 도구가 읽는 키는 모두 바이트 단위로 그대로 둡니다.](add-keys-without-breaking-existing-ones.svg)

변경 전:

```markdown
---
id: card-0412
name: Retry with jitter
applies_to: [http-client, queue-consumer]
sources:
  - url: https://example.com/backoff-notes
---
```

변경 후:

```markdown
---
type: Reference
title: Retry with jitter
description: Spread retries with a random delay so that clients that failed together do not retry together.
id: card-0412
name: Retry with jitter
applies_to: [http-client, queue-consumer]
sources:
  - url: https://example.com/backoff-notes
---
```

줄을 끼워 넣으십시오. YAML을 불러왔다가 다시 써서 내보내서는 안 됩니다. 블록을 다시 직렬화하는 YAML 라이브러리는 키 순서를 바꾸고, 따옴표를 바꾸고, 주석을 지웁니다. [명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)는 기존 파일을 바꾸는 생산자가 바꾸지 않은 값을 다시 포맷하지 않아야 하고(SHOULD NOT), 알지 못하는 키를 유지해야 한다(MUST)고 말합니다(OKF v0.3 §4, §4.1). [손대지 않은 것은 보존하기](../extensions/preserve-what-you-did-not-touch.md)를 참고하십시오.

## 유효성 검사 도구가 말한 것과, 받아들인 이유

공식 유효성 검사 도구는 카드에 대해 두 종류의 결과를 보고했고, 어느 것도 오류가 아니었습니다.

- `x-` 접두사가 없는 키에 대한 알림 약 1,100건. 명세는 생산자가 자기 키를 `x-<producer>-<name>`으로 짓는 것이 좋다고 말합니다(SHOULD, OKF v0.3 §4.1). 우리의 `id`, `name` 등은 번들보다 먼저 있던 것입니다.
- `sources`에 대한 경고 약 1,500건. 카드는 `sources`를 자기 방식의 참고 문헌 목록으로 써 왔습니다. 명세도 `sources`를 정의하고, 각 항목에 `resource`를 요구합니다(OKF v0.3 §5.1). 우리 항목은 URL이 다른 키 아래에 있었으므로 유효성 검사 도구가 표시했습니다.

둘 다 받아들였습니다. 소비자는 알 수 없는 키를 거부해서는 안 되므로(OKF v0.3 §4.1, §11), 카드는 이해하지 못하는 것을 건너뛰는 모든 OKF 도구에서 계속 읽을 수 있습니다. 이름을 바꾸려면 스크립트와 모든 카드를 조율해 바꿔야 하는데, 그렇게 해서 이득을 볼 독자가 없었습니다.

두 번째 결과는 시작하기 전에 확인해야 할 것입니다. 기존 키 이름을 명세가 정의한 키와 비교하십시오. `type`, `title`, `description`, `resource`, `tags`(OKF v0.3 §4.1)와 `sources`, `generated`, `verified`, `status`, `stale_after`, `superseded_by`(OKF v0.3 §5)입니다. 충돌이 있으면 OKF 소비자가 여러분의 값을 OKF의 의미로 읽습니다. `sources`의 경우에는 경고가 나왔습니다. `status`의 경우에는 동작이 달라집니다. `draft | stable | deprecated` 밖의 값은 stable이 아닌 것으로 취급되어 현재의 지식에서 빠집니다(OKF v0.3 §5.4).

## 드는 비용과, 하지 말아야 할 때

비용은 시끄러운 유효성 검사 도구입니다. 한 디렉터리에서 오류가 아닌 결과가 약 2,600건 나오면 정말 문제인 것을 찾기 어려우므로, 이미 아는 것은 보고서에서 걸러 내거나 범주별로 읽으십시오.

다음 경우에는 얹지 말고 이름을 바꾸십시오.

- 기존 키가 명세의 키와 충돌하면서 다른 의미를 가질 때.
- 그 키를 읽는 도구를 바꾸기 쉬울 때. 도구의 데이터를 `x-` 키로 옮기면 번들이 더 깔끔해집니다. [도구의 데이터는 확장 키에 두기](../extensions/keep-tool-data-in-extension-keys.md)를 참고하고, 접두사는 [접두사를 일찍 정하기](../extensions/choose-your-prefix-early.md)가 설명하는 대로 한 번에 정하십시오.

## 근거

`experienced`입니다. 카드 약 1,000장에 적용했고, 그 뒤에 공식 유효성 검사 도구를 한 번 돌려 결과를 종류별로 세었습니다. 읽는 스크립트는 같은 키로 계속 동작했습니다. 공식 유효성 검사 도구 외의 다른 OKF 도구로 카드를 시험해 보지는 않았습니다.
