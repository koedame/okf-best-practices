---
type: Practice
title: 인덱스가 조회표로 쓰이도록 설명을 쓰세요
description: 독자가 찾을 법한 단어를 각 설명에 넣으면, 인덱스 하나만 읽고도 페이지를 열지 않은 채 "이 주제의 페이지가 있는가?"에 답할 수 있습니다. 약 1,000장의 참조 카드 라이브러리에서는 각 설명에 카드의 용도를 적습니다.
tags: [index, description]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/descriptions-make-the-index-a-lookup.md
x-okfbp-source-sha256: "526c818cae91c4b3791fca9fd9088a719ee9dfd491bd8f6e92a4346ca887647f"
---

# 인덱스가 조회표로 쓰이도록 설명을 쓰세요

인덱스의 각 줄에 사람들이 찾는 단어가 들어 있어야 인덱스가 조회표로 쓰입니다. 인덱스를 훑어보는 독자가 그 줄만 보고도 페이지가 자기 질문에 답하는지 알 수 있도록 각 `description`을 씁니다. 이 규칙은 우리가 정한 것이며, 효과를 측정한 것은 아닙니다.

## 상황

우리의 가장 큰 번들 섹션은 약 1,000장의 참조 카드 라이브러리입니다. 카드 한 장이 재사용할 수 있는 아이디어 하나를 설명하고, 인덱스에는 카드마다 한 줄씩 약 1,000줄이 있습니다. 제목만 보고 카드를 찾으려고 1,000줄을 읽는 사람은 없습니다. 제목은 아이디어의 이름이지만, 독자는 문제를 안고 찾아오기 때문입니다.

## 우리가 한 일

각 카드의 설명에는 아이디어가 무엇인지, 어디에 쓰이는지를 그 아이디어가 유용한 상황의 말로 적습니다. 인덱스 줄에는 그 설명을 그대로 옮깁니다. [명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)가 인덱스 항목에 권장하는 방식입니다(OKF v0.3 §8).

아이디어의 이름만 적은 설명은 다음과 같습니다.

```markdown
* [Retry with jitter](retry-with-jitter.md) - A pattern for retries.
* [Circuit breaker](circuit-breaker.md) - A resilience pattern.
```

조회에 답하는 설명은 다음과 같습니다.

```markdown
* [Retry with jitter](retry-with-jitter.md) - Spread retries with a random delay; use for HTTP clients, queue consumers and scheduled jobs that fail together.
* [Circuit breaker](circuit-breaker.md) - Stop calling a failing dependency for a cool-down period; use when timeouts pile up and exhaust worker threads.
```

"스케줄된 작업"이나 "워커 스레드"를 찾는 독자는 이제 카드를 하나도 열지 않고, 인덱스 파일을 읽거나 검색하는 것만으로 해당하는 줄을 찾습니다.

우리의 작성 규칙은 다음과 같습니다.

- 한두 문장으로 씁니다. 첫 문장은 페이지가 무엇을 주장하거나 담고 있는지 말합니다. 필요하면 둘째 문장에서 어디에 적용되는지 밝힙니다.
- 인덱스 줄에는 frontmatter의 `description`과 같은 글을 씁니다. 문장은 하나, 위치는 두 곳이며 서로 어긋나지 않습니다.

명세는 `description`을 한 문장으로 설명합니다(OKF v0.3 §4.1). 페이지가 무엇인지와 어디에 적용되는지를 한 문장에 담을 수 없을 때는 우리도 두 번째 문장을 허용합니다. 한 문장을 엄격하게 지키고 싶다면 위의 예처럼 세미콜론으로 같은 일을 할 수 있습니다.

## 도움이 되는 곳과 되지 않는 곳

이 방법은 무엇이 있는지 보이게 하는 일에 관한 것입니다. 에이전트가 질문에 더 잘 답하게 해 주지는 않습니다. 우리 테스트에서 눈에 띄는 단어를 검색하면 답을 찾을 수 있는 질문은 OKF 구조가 있든 없든 결과가 같았습니다. [문서를 OKF 형태로 바꿔도 에이전트의 답변 정확도는 오르지 않았습니다](../agents/structure-did-not-raise-accuracy.md)와 [검색이 이미 답을 찾아내는 질문에는 OKF 구조가 도움이 되지 않았습니다](../compare/okf-and-search.md)을 참고하세요. 조회표처럼 읽을 수 있는 인덱스의 가치는, 사람이든 에이전트든 전체 집합을 한눈에 보고 무엇이 있는지 알아챌 수 있다는 점입니다. 검색해 볼 생각을 하지 못한 것도 거기서 눈에 들어옵니다.

## 비용과 하지 말아야 할 때

설명이 길어지면 인덱스도 길어집니다. 모든 줄이 쓸모 있더라도 1,000줄짜리 인덱스는 깁니다. [인덱스는 계획보다 커집니다](indexes-grow.md)와 [인덱스를 항상 로드되는 컨텍스트에 두지 마세요](indexes-in-always-loaded-context.md)를 참고하세요. 독자가 쓸 단어를 예상해서 설명을 쓰려면 페이지를 읽어야 하는데, 이는 [설명은 페이지를 읽은 뒤에 씁니다](../frontmatter/write-descriptions-by-reading.md)와 같은 비용입니다.

독자가 늘 오류 코드나 함수 이름처럼 고유한 이름을 들고 찾아온다면, 일반 검색으로 페이지를 찾을 수 있으므로 설명은 일치하는지 확인해 주는 역할만 하면 됩니다.

## 근거

이 규칙은 `reasoned` 단계입니다. 카드를 OKF로 옮기면서 정했습니다. 훑어볼 수 있는 인덱스가 이 형식을 채택한 이유 가운데 하나였기 때문입니다. 독자가 인덱스에서 카드를 찾은 빈도는 측정하지 않았고, 이 설명을 더 짧은 설명과 비교하지도 않았습니다. 직접 해 본다면 조회에 실패하는 경우를 측정하세요. 알맞은 페이지가 있었는데 독자가 인덱스에서 찾지 못한 질문이 그 대상입니다.
