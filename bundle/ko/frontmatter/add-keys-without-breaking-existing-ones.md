---
type: Practice
title: 이미 있는 frontmatter 위에 OKF 키를 얹습니다
description: 도구가 이미 페이지의 frontmatter를 읽고 있다면, 맨 위에 type, title, description을 추가하고 기존 키는 모두 그대로 두세요. 그러면 유효성 검사 도구가 알림을 내는데, 이 알림은 받아들이세요. 키 이름은 명세가 정의한 키와 충돌할 때만 바꾸세요.
tags: [frontmatter, migration, extensions]
x-okfbp-nav-title: "기존 키 위에 키 더하기"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/add-keys-without-breaking-existing-ones.md
x-okfbp-source-sha256: "341213645de55c144e3c4aa7542c797d7a4d873c547e90830b80b063d03bd810"
---

# 이미 있는 frontmatter 위에 OKF 키를 얹습니다

이미 frontmatter가 있는 페이지도 기존 frontmatter를 잃지 않고 번들에 넣을 수 있습니다. 기존 페이지 약 1,000개의 맨 위에 키 세 개만 추가하고 나머지는 그대로 두었더니, 이 페이지들을 읽는 스크립트도 고치지 않고 계속 쓸 수 있었습니다. 두 가지를 모두 측정해 보니 모든 카드가 정확히 세 줄씩 늘었을 뿐 사라진 줄은 없었고, 스크립트의 출력도 전후가 똑같았습니다.

## 있었던 일

참조 카드 약 1,000장으로 이루어진 라이브러리가 있었고, 카드마다 이미 frontmatter가 있었습니다. 식별자, 이름, 카드를 적용하는 상황의 목록, 출처와 그 밖의 몇 가지 필드입니다. 카드를 검색하고 나열하는 스크립트가 이 키들을 읽고 있었기 때문에, OKF에 맞춰 키 이름을 바꾸려면 스크립트와 테스트, 모든 카드를 한꺼번에 고쳐야 했습니다.

## 대응

각 카드의 맨 위에 `type`, `title`, `description`을 넣고, 기존의 모든 줄은 제자리에 두었습니다. `title`에는 카드에 이미 있는 이름을 그대로 씁니다. 같은 값이 두 번 들어가지만, 둘이 달라지면 테스트가 실패하므로 서로 어긋날 일은 없습니다.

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

키는 줄을 끼워 넣어서 추가하고, YAML을 불러온 뒤 다시 써서 저장하지 마세요. YAML 라이브러리로 블록을 다시 직렬화하면 키 순서와 따옴표가 바뀌고 주석이 사라질 수 있습니다. 나중에 마이그레이션 전 상태의 카드로 시험해 보았습니다. 널리 쓰이는 Python YAML 라이브러리로 frontmatter 블록을 불러와 기본 설정으로 다시 쓰자, 모든 카드의 바이트가 바뀌었고 대부분은 긴 줄의 줄바꿈 위치가 달라진 것이었습니다. 이렇게 줄바꿈 위치가 바뀌면 [문장 안의 줄바꿈은 줄 단위 검색에서 구절을 숨깁니다](../agents/wrapped-lines-hide-phrases-from-search.md)에서 다루듯 검색에서 구절이 숨기도 합니다. 줄바꿈을 끄고 다시 해도 카드의 36%가 바뀌었고, 주석이 있던 몇 안 되는 카드에서는 주석이 사라졌습니다. 값의 모양만이 아니라 값 자체를 바꾸는 라이브러리도 있습니다. [frontmatter를 불러와 다시 쓰면 건드리지 않은 키까지 바뀝니다](yaml-round-trips-rewrite-untouched-keys.md)에서 그런 라이브러리 다섯 개를 비교합니다. [명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)에 따르면, 기존 파일을 수정하는 생산자는 바꾸지 않은 값을 다시 포맷하지 않아야 하고(SHOULD NOT), 알지 못하는 키는 유지해야 합니다(MUST)(OKF v0.3 §4, §4.1). [건드리지 않은 바이트는 그대로 두기](../extensions/preserve-what-you-did-not-touch.md)를 참고하세요.

## 유효성 검사 도구의 결과를 그대로 받아들인 이유

공식 유효성 검사 도구를 카드에 돌리자 두 종류의 결과가 나왔고, 오류는 하나도 없었습니다.

- `x-` 접두사가 없는 키에 대한 알림 약 1,000건으로, 카드마다 한 건씩입니다. 명세는 생산자가 자체 키의 이름을 `x-<producer>-<name>` 형식으로 짓도록 권하지만(SHOULD, OKF v0.3 §4.1), 카드의 `id`, `name` 등은 번들을 만들기 전부터 있던 키입니다.
- `sources`에 대한 경고 약 1,500건으로, 모든 카드에서 나왔습니다. 카드에서는 `sources`를 자체 형식의 참고 문헌 목록으로 써 왔는데, 명세도 `sources`를 정의하고 항목마다 `resource`를 요구합니다(OKF v0.3 §5.1). 카드의 항목은 URL을 다른 키 아래에 두었기 때문에 경고로 표시되었습니다.

둘 다 그대로 두었습니다. 소비자는 알 수 없는 키를 거부해서는 안 되므로(OKF v0.3 §4.1, §11), 어떤 OKF 도구든 이해하지 못하는 키는 건너뛰고 카드를 읽을 수 있습니다. 이름을 바꾸려면 스크립트와 모든 카드를 함께 고쳐야 하는데, 그렇게 해서 덕을 볼 독자가 없었습니다.

시작하기 전에 확인해야 할 것은 두 번째 결과 쪽입니다. 기존 키 이름을 명세가 정의한 키와 비교하세요. `type`, `title`, `description`, `resource`, `tags`(OKF v0.3 §4.1)와 `sources`, `generated`, `verified`, `status`, `stale_after`, `superseded_by`(OKF v0.3 §5)입니다. 이름이 겹치면 OKF 소비자는 그 값을 OKF가 정한 의미로 읽습니다. `sources`는 경고로 끝났지만, `status`였다면 동작까지 달라졌을 것입니다. `draft | stable | deprecated` 이외의 값은 stable이 아닌 것으로 취급되어 현재 지식에서 빠지기 때문입니다(OKF v0.3 §5.4).

## 비용과 적용하지 말아야 할 경우

대신 유효성 검사 도구의 결과가 지나치게 많아집니다. 한 디렉터리에서 오류가 아닌 결과가 약 2,500건 나오면 진짜 문제가 묻히기 쉬우므로, 이미 아는 결과는 보고서에서 걸러 내거나 범주별로 나누어 읽으세요.

다음 경우에는 얹지 말고 이름을 바꾸세요.

- 기존 키가 명세의 키와 이름이 같은데 의미가 다를 때.
- 그 키를 읽는 도구를 쉽게 고칠 수 있을 때. 도구의 데이터를 `x-` 키로 옮기면 번들이 더 깔끔해집니다. [도구의 데이터는 확장 키에 두기](../extensions/keep-tool-data-in-extension-keys.md)를 참고하고, 접두사는 [접두사를 일찍 정하기](../extensions/choose-your-prefix-early.md)에서 설명하듯 한 번만 정하세요.

## 근거

근거 수준은 `measured`(측정)이며, 카드 약 1,000장으로 이루어진 라이브러리 하나에서 측정했습니다. 마이그레이션한 모든 카드의 diff를 읽어 보니, 모든 카드의 frontmatter 맨 위에 같은 세 줄이 추가되었을 뿐 기존 줄은 하나도 지워지거나 바뀌지 않았습니다. 마이그레이션 전과 후의 카드에 읽는 스크립트를 서로 다른 쿼리 다섯 개로 실행했고, 다섯 출력이 모두 같았습니다. 공식 v0.3 유효성 검사 도구를 다시 돌려 카드에 나온 결과를 종류별로 세어 보니 알림 약 1,000건, 경고 약 1,500건이었고 오류는 없었습니다. YAML 왕복은 사본으로 따로 한 실험이고, 라이브러리 하나를 기본 설정으로만 썼습니다. 주석과 레이아웃을 보존하는 라이브러리라면 덜 바뀔 수 있습니다. 각 확인은 결정적이며 한 번씩 실행했습니다. 공식 유효성 검사 도구 말고는 다른 OKF 도구로 카드를 시험하지 않았습니다.
