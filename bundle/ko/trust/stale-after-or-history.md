---
type: Practice
title: 검토 날짜가 실제로 있을 때만 stale_after를 쓰고, staleness는 이력에서 읽으세요
description: OKF의 stale_after는 그 날짜 이후에는 페이지를 다시 확인해야 한다는 고정된 날짜입니다. 우리 페이지에는 하나도 없으며, staleness는 버전 이력과 핑거프린트로 탐지합니다. stale_after는 결정의 검토 시점이 실제로 특정 날짜로 정해져 있을 때만 쓸 생각입니다.
tags: [trust, staleness, lifecycle]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/stale-after-or-history.md
x-okfbp-source-sha256: "6c0718afbc59dc7777927ec27c5783bef909407a4ed99502f668c8271adadfec"
---

# 검토 날짜가 실제로 있을 때만 stale_after를 쓰고, staleness는 이력에서 읽으세요

`stale_after`는 "누가 언제 이것을 다시 봐야 하는가?"에 날짜로 답합니다. 대부분의 페이지는 날짜가 지나서가 아니라, 페이지가 설명하는 무언가가 바뀌어서 오래된 것이 됩니다. 우리는 날짜 대신 그 변경 자체를 탐지하며, `stale_after`는 쓰지 않습니다.

## 명세의 내용

[명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)는 `stale_after`를 절대 시각으로 정의합니다. 현재 시각이 그 시각과 같거나 그 이후이면 페이지는 stale입니다. "Stale means that a person or a process must check the content again. It does not mean that the content is false."(stale은 사람이나 프로세스가 내용을 다시 확인해야 한다는 뜻입니다. 내용이 거짓이라는 뜻은 아닙니다.) 소비자는 파싱할 수 없는 값을 fresh로 취급해서는 안 됩니다(OKF v0.3 §5.5).

값은 오프셋이 있는 RFC 3339 date-time이거나, 그날 UTC 자정을 뜻하는 전체 날짜입니다(OKF v0.3 §5). 출처와 수명 주기를 다루는 다른 키와 마찬가지로 선택 사항입니다(OKF v0.3 §5).

```yaml
---
type: Reference
title: Supported client versions
stale_after: "<the date the support window is reviewed>"
---
```

## 무슨 일이 있었나

문서를 OKF로 옮길 때 `stale_after`가 들어갈 자리를 살펴보았습니다. 모든 번들을 검색했지만 이를 쓰는 페이지는 없었습니다. 다른 사람들의 도구를 분석한 노트와 우리 추적성 도구에 있는 템플릿만 예외였습니다.

우리 번들에서 오래된 페이지가 되는 것은 다른 무언가를 설명하는 페이지입니다. 방법 가이드는 스크립트와 설정을 설명하고, 설계 페이지는 시스템의 구조를, 설계 문서는 코드를 설명합니다. 이 페이지들은 설명 대상이 바뀔 때 오래된 것이 됩니다. 그 변경은 페이지를 쓴 다음 날 일어날 수도 있고, 1년이 지나도 일어나지 않을 수도 있습니다. 페이지를 쓸 때 고른 날짜로는 어느 쪽인지 알 수 없습니다.

외부 OKF 작성 스킬을 분석했을 때도 반대쪽에서 같은 결론에 이르렀습니다. 작성자를 위한 그 스킬의 규칙은 모르는 필드를 채우지 말라고 합니다. 사람이든 에이전트든, 작성자는 페이지가 언제 오래된 것이 될지 거의 알지 못합니다.

## 우리가 한 일

`stale_after`는 쓰지 않고 변경 자체를 탐지합니다.

- **방법 가이드와 그 밖의 산문:** staleness 탐지기가 버전 이력을 읽습니다. 페이지를 마지막으로 편집한 커밋을 가져와 페이지가 언급하는 파일을 찾고, 그 뒤에 그중 하나가 바뀌면 페이지에 표시합니다. 페이지에는 아무것도 추가하지 않습니다. [오래된 페이지는 frontmatter의 해시가 아니라 이력에서 알아낼 수 있습니다](../staleness/staleness-from-history.md)를 참고하세요.
- **설계 페이지:** 각 페이지가 `sources`에 소스 파일과 해시를 나열하고, 해시가 맞지 않으면 테스트가 실패합니다. [출처를 따라가야 하는 페이지에만 신뢰 필드를 두세요](trust-fields-where-they-pay.md)를 참고하세요.
- **추적성 문서:** 추적성 도구는 각 문서가 의존하는 코드와 문서의 핑거프린트를 저장하고, 핑거프린트가 맞지 않으면 재확인을 보고합니다.

`stale_after`를 쓸 곳이 한 군데 있습니다. 계약 갱신이나 지원 기간 종료처럼 검토의 계기가 실제로 날짜인 설계 결정입니다. 우리 추적성 도구는 이미 `stale_after`를 지난 페이지를 경고로 보고하므로, 그런 결정은 새로운 메커니즘 없이 날짜를 가질 수 있습니다.

## 비용과 하지 말아야 할 때

- `stale_after`가 없으면, 일반적인 OKF 소비자는 모든 페이지를 fresh로 봅니다. 우리의 이력 기반 탐지기에 대해서는 알지 못합니다. staleness를 보고하는 것은 우리 도구뿐입니다.
- 이력 기반 탐지는 페이지가 버전 관리 아래 있어야 하고, 페이지 본문이 의존 대상을 이름으로 밝혀야 합니다. 디렉터리 없이 파일 이름만 언급한 페이지는 놓칩니다.
- 짐작으로 정한 `stale_after`는 양쪽으로 해롭습니다. 너무 일찍 정하면 멀쩡한 페이지에 경고가 납니다. 너무 늦게 정하면 소비자에게 오래된 페이지를 fresh라고 알립니다. 그 날짜가 왜 맞는지 말할 수 없다면 키를 쓰지 마세요.

콘텐츠가 일정에 따라 만료된다면(가격, 로테이션, 종료일이 공지된 버전) `stale_after`가 잘 맞으며, 파싱할 수 없는 값은 절대 fresh가 아니라는 명세의 규칙이 오타로부터 보호해 줍니다.

## 근거

`reasoned` 단계입니다. 어떤 페이지도 `stale_after`를 쓰지 않는다는 것은 모든 번들을 검색한 결과입니다. 이유는 우리의 판단과 명세의 본문에 있습니다. 같은 페이지에서 `stale_after`와 이력 기반 탐지를 비교해 본 적은 없습니다.
