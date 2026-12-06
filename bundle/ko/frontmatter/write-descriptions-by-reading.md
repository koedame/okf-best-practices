---
type: Practice
title: 설명은 페이지를 읽은 뒤에 씁니다
description: 아무도 읽지 않은 텍스트로 설명을 한꺼번에 채우지 마세요. 인덱스를 읽는 사람은 설명을 보고 페이지를 열지 판단하므로, 설명이 틀리면 엉뚱한 페이지를 열게 됩니다. 여기서는 설명 약 360개를 한 페이지씩 썼습니다.
tags: [frontmatter, description, migration]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/write-descriptions-by-reading.md
x-okfbp-source-sha256: "580f0b8629899b403d6e498695c9651a53a7e980a13e838adc67e4ec889d1060"
---

# 설명은 페이지를 읽은 뒤에 씁니다

`description`은 페이지에 무엇이 들어 있는지에 대한 약속입니다. 설명을 한꺼번에 생성하지 않기로 하고, 각 설명은 해당 페이지를 읽은 뒤에 썼습니다. 이 규칙은 마이그레이션하기 전에 정한 것이며, 측정한 결과가 아닙니다.

## 설명은 왜 읽은 뒤에 써야 하는가

[명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)는 `description`에 두 가지 역할을 줍니다. 개념에서는 한 문장짜리 요약입니다(OKF v0.3 §4.1). 인덱스에서는 각 줄에 포함하는 것이 좋고(SHOULD, OKF v0.3 §8), 번들 루트에서는 "an agent that has access to many bundles can read … to select a bundle"(번들 여러 개에 접근할 수 있는 에이전트가 이를 읽고 번들을 고를 수 있는) 문장입니다(OKF v0.3 §8.1).

두 역할 모두에서, 읽는 사람은 페이지를 열어 보는 대신 설명을 보고 판단합니다. 설명이 틀렸다면 엉뚱한 페이지를 열고 나서야 그 사실을 알게 되거나, 맞는 페이지를 끝내 열지 않게 됩니다. 파일 이름이나 첫 문단으로 만들어 낸 문장은, 아무도 페이지와 대조해 보지 않으면 인덱스를 믿을 수 없을 만큼 자주 틀립니다.

## 대응

OKF로 옮길 기존 페이지가 약 360개 있었습니다. 일괄 변환을 했다면 모든 페이지를 한 번에 다시 쓰고 각 `description`을 기계적으로 채웠을 것입니다. 하지만 그렇게 하지 않았습니다. 디렉터리를 하나씩 옮기면서, 페이지를 읽으며 설명을 썼습니다. [디렉터리 하나씩 마이그레이션하기](../adopt/migrate-one-directory-at-a-time.md)를 참고하세요. 지금은 번들의 작성 규칙에 이 내용이 그대로 적혀 있습니다. 설명을 일괄 생성하지 않는다는 것입니다.

이 규칙에서 중요한 것은 읽었는지이지, 누가 입력하는지가 아닙니다. 사람이든 에이전트든, 페이지를 열고 그 내용을 바탕으로 문장을 쓴다면 규칙을 따르는 것입니다. 파일 이름으로 설명 수백 개를 채우는 스크립트는 규칙을 따르지 않는 것입니다.

차이는 인덱스에서 드러납니다.

```yaml
# written from the file name
description: Notes about the restore script.

# written after reading the page
description: Restores one database from last night's snapshot; refuses to run while the service is still accepting writes.
```

첫 문장은 그 디렉터리의 거의 모든 페이지에 들어맞습니다. 두 번째 문장을 보면, 이 페이지가 자신의 질문에 답하는지 읽는 사람이 판단할 수 있습니다.

참조 카드 라이브러리에서는 한 걸음 더 나아가 읽는 사람이 찾을 만한 단어를 각 설명에 넣어서, 인덱스를 조회표처럼 훑어볼 수 있게 했습니다. [설명이 인덱스를 조회용으로 만듭니다](../index-and-log/descriptions-make-the-index-a-lookup.md)를 참고하세요.

## 비용과 적용하지 말아야 할 경우

시간이 더 걸립니다. 모든 페이지를 열어 이해한 뒤에야 번들에 넣을 수 있으므로, 큰 마이그레이션에는 모든 페이지를 읽는 만큼의 시간이 듭니다. 걸린 시간은 측정하지 않았습니다.

직접 겪은 경우는 아니지만, 같은 논리로 규칙을 완화할 수 있는 경우가 있습니다. 누군가 쓰고 검토한 요약이 원본에 이미 있을 때입니다. 예를 들어 컬럼마다 다듬어진 주석이 달린 스키마가 그렇습니다. 이런 텍스트를 복사하는 것은 여기서 말하는 의미로는 읽은 것과 같습니다. 문장마다 책임지는 사람이 있기 때문입니다. 규칙이 배제하는 것은 아무도 확인하지 않은 문장입니다.

## 근거

근거 수준은 `reasoned`(추론)입니다. 명세에서 `description`을 쓰는 용도(OKF v0.3 §4.1, §8, §8.1)를 바탕으로, 마이그레이션하기 전에 규칙을 정했습니다. 일괄 생성한 설명과 손으로 쓴 설명을 비교하지 않았고, 어느 쪽 때문에 엉뚱한 페이지로 간 독자가 몇 명인지도 집계하지 않았습니다. 직접 두 방식을 시험해 본다면, 문장이 얼마나 매끄러워 보이는지가 아니라 인덱스가 독자를 엉뚱한 페이지로 보내는 빈도로 판단하세요.
