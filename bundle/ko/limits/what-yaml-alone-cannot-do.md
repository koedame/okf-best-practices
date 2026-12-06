---
type: Concept
title: frontmatter만으로는 할 수 없었던 일
description: "YAML frontmatter에서 풀려 했으나 본문이나 도구의 도움 없이는 풀지 못한 다섯 가지 문제입니다. 콘텐츠 해시, 타입이 있는 관계, YAML이 다른 타입으로 읽는 값, 파싱 비용, 손으로 쓴 스타일을 다룹니다. 각각에 대해 시도한 것, 부족했던 것, 더한 것을 적었습니다."
tags: [frontmatter, yaml, limits, tooling]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /limits/what-yaml-alone-cannot-do.md
x-okfbp-source-sha256: "2a200a8efe9721b5217704defab7c867e2b154d27f38740a7f6e5a6754f9a499"
---

# frontmatter만으로는 할 수 없었던 일

frontmatter는 페이지에 관한 사실을 저장하기에 좋은 곳입니다. 하지만 계산하거나 검사해야 하는 것, 여러분의 키를 모르는 도구가 읽어야 하는 것을 저장하기에는 맞지 않습니다. 우리는 다섯 번 YAML만으로 문제를 풀려 했고, 그때마다 도구를 더하거나 정보를 본문에도 적어야 했습니다.

근거의 수준은 섞여 있습니다. 아래 항목 중 일부는 측정했고, 일부는 우리가 겪었고, 하나는 설계 결정입니다. 각 절에 어느 쪽인지 적었습니다.

## 콘텐츠 해시: 명세에는 이를 위한 필드가 없습니다

**시도한 것.** 설계 페이지 몇 개가 있었고, 각 페이지는 설정 파일 몇 개를 설명했습니다. 설정 파일이 바뀌었는데 페이지는 그대로이면 검사가 실패하게 하고 싶었습니다. [명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)는 `sources`, `generated`, `verified`, `status`, `stale_after`를 정의하지만 (OKF v0.3 §5) 해시 필드는 없습니다. 그래서 각 페이지는 설정 파일을 `sources`에 나열하고, 해시는 명세가 생산자 키에 대해 정한 형태의 확장 키에 두었습니다 (OKF v0.3 §4.1).

```yaml
---
type: Design
title: Job runner layout
description: Which machine runs scheduled jobs, and which files it reads.
sources:
  - id: runner-config
    resource: ../../config/runner.yaml
x-acme-sha256:
  ../../config/runner.yaml: "9f2c41..."
---
```

**부족했던 것.** YAML은 해시를 담을 수는 있어도 비교하지는 못합니다. 파일이 바뀐 것을 frontmatter는 알아채지 못합니다. 다른 OKF 도구는 `sources` 항목을 외부 자료에 대한 참조로 취급하고, 명세가 허용하는 대로 확장 키는 무시합니다 (OKF v0.3 §4.1).

**더한 것.** 우리가 만든 검사 도구가 확장 키를 읽고 파일을 해시해서, 둘이 다르면 테스트 실행을 실패시킵니다. 나중에 같은 일을 자체 핑거프린트로 하는 도구가 하나 더 있음을 알고 둘을 합쳤습니다 ([핑거프린트 방식은 하나로](../staleness/one-fingerprint-mechanism.md) 참고). 키는 확장 키로 남았습니다. 근거: 측정한 결과가 아니라 설계 결정입니다.

## 타입이 있는 관계: frontmatter에 담을 수는 있지만 읽는 쪽이 없습니다

**시도한 것.** 우리의 추적성 도구는 테스트가 요구사항을 *검증*하고 설계가 요구사항에서 *도출*된다는 것을 알아야 합니다. 명세는 링크에 타입이 없다고 하고 (OKF v0.3 §2), 타입이 있는 관계는 검토했으나 보류된 항목으로 올려 둡니다 (OKF v0.3 §12.2). 그래서 도구는 타입이 있는 링크를 확장 키에 보관했습니다.

```yaml
x-acme-relations:
  - relation: derived-from
    target: REQ-0012
  - relation: verifies
    target: REQ-0014
```

**부족했던 것.** 범용 OKF 도구는 본문의 링크와 명세가 이름을 정한 경로 필드로 번들 그래프를 만듭니다 (OKF v0.3 §6.2, §6.4). 확장 키는 어느 쪽도 아닙니다. 뷰어나 그래프 도구는 이 페이지들을 서로 연결되지 않은 것으로 보여 줍니다.

**더한 것.** 도구가 같은 관계를 본문에 일반 Markdown 링크로, 두 개의 마커 사이에 적고, 이 블록을 사람이 편집하게 하지 않습니다. 자세한 내용은 [범용 도구는 확장 키를 무시합니다](generic-tools-ignore-your-extensions.md)에 있습니다. 근거: 설계 결정입니다.

## YAML이 다른 타입으로 읽는 값

**시도한 것.** 느린 명령을 더 빠르게 다시 구현했고, 처음 구현과 바이트 단위로 같은 출력을 내게 하고 싶었습니다.

**부족했던 것.** 같은 frontmatter가 파서에 따라 다른 뜻이 될 수 있습니다. `Off`라는 제목은 YAML 1.2에서는 문자열이지만 YAML 1.1에서는 불리언이며, 여전히 많은 파서가 1.1을 기본으로 씁니다. 따옴표 없는 `1.10`은 두 버전 모두에서 숫자이므로 끝의 0이 사라집니다. 명세는 코어 스키마의 YAML 1.2를 요구하고 숫자나 불리언처럼 보이는 값은 따옴표로 감싸라고 권고하지만 (OKF v0.3 §4), 손으로 쓴 페이지가 항상 이를 따르지는 않습니다. 중복 키와 깨진 YAML도 두 파서가 다르게 읽는 경우를 늘립니다. 생산자는 중복 키를 써서는 안 되고, 소비자는 이를 거부할 수 있습니다 (OKF v0.3 §4).

```yaml
title: Off          # a string to a YAML 1.2 parser, a boolean to a YAML 1.1 parser
version: 1.10       # a number to both: 1.1, not "1.10"
title: Off switch   # duplicate key: which one wins depends on the parser
```

**더한 것.** 빠른 구현은 똑같이 읽는다고 보장할 수 없는 입력을 거부하고, 아무것도 출력하지 않은 채 해당 페이지를 원래 구현에 넘깁니다. 우리 검사 도구는 frontmatter가 YAML 매핑이 아닌 페이지를 오류로 중단하지 않고 하나의 발견 사항으로 보고합니다. 근거: 우리가 겪은 일입니다.

## 비용의 대부분은 파싱이었습니다

**시도한 것.** 우리 검사 도구는 실행할 때마다 페이지 약 1,700개의 frontmatter를 모두 파싱했습니다.

**부족했던 것.** 검사 한 번에 4.0~4.9초가 걸렸고, 프로파일러로 보니 8.5초 중 약 7초가 YAML 파싱이었습니다. frontmatter는 쓰기는 싸지만, 이 규모에서는 읽기가 공짜가 아닙니다.

**더한 것.** C로 구현한 파서를 쓰자 검사가 1.4~1.9초로 줄었고, 페이지 약 1,650개에서 결과는 같았습니다. 추적성 도구는 파싱 결과를 캐시하기도 했습니다. 캐시 키는 frontmatter 텍스트 자체의 해시이며, 문서 약 250개에서 변경 없는 검사의 CPU 시간이 195ms에서 128ms로 줄었습니다. 키가 텍스트이므로 편집된 페이지가 오래된 값을 돌려주는 일은 없습니다. 캐시 형식이 정확하게 담지 못하는 값은 캐시하지 않습니다. 근거: 우리 머신에서 한 번 측정했습니다. [검사 도구를 빠르게 만들기](../checks/make-the-checker-fast.md)를 참고하세요.

## 손으로 쓴 스타일이 줄 단위 다시 쓰기를 깨뜨렸습니다

**시도한 것.** frontmatter를 편집하는 도구는 바꾸지 않은 값의 서식을 건드리면 안 되고 (OKF v0.3 §4), 모르는 키는 보존해야 합니다 (OKF v0.3 §4.1). 우리 추적성 도구는 건드리지 않은 줄을 바이트 단위로 그대로 유지하려고 frontmatter를 줄 단위로 다시 썼고, 각 키가 어디서 끝나는지는 줄의 생김새로 판단했습니다.

**부족했던 것.** 사람은 YAML을 유효한 여러 형태로 씁니다. 그중 네 가지가 편집을 깨뜨렸습니다. 목록 중간의 왼쪽 끝에 붙은 주석, 따옴표를 친 키, 왼쪽 끝에서 닫히는 흐름 스타일 목록, 왼쪽 끝에서 이어지는 따옴표 문자열입니다.

```yaml
tags: [design,
  storage
]                       # flow style closing at the left edge
"owner": platform       # quoted key
# a comment at the left edge
notes: "first line
continues here"         # quoted string continuing at the left edge
```

**더한 것.** 이제 도구는 키의 범위를 줄의 생김새가 아니라 파서의 결과에서 가져옵니다. 문서가 각각 약 85~160개인 실제 번들 네 개에서 모든 문서의 모든 키를 왕복시켜 보고, 다른 줄, 값, 순서, 본문이 하나도 바뀌지 않았는지 확인했습니다. 이 왕복에서 결함 세 가지가 나왔습니다. 중첩 목록이 프로그래밍 언어의 문자열 표현으로 적힌 것, 위에서 본 어긋난 키 범위, 쓸 때마다 CRLF 파일이 LF로 바뀐 것입니다. 근거: 이 번들 네 개에서 측정했습니다. [건드리지 않은 바이트는 그대로 두기](../extensions/preserve-what-you-did-not-touch.md)를 참고하세요.

## 공통점

frontmatter는 사실을 적습니다. 계산하거나 비교하지 않고, 다른 도구가 여러분의 키를 이해하게 만들지도 못합니다. 사실을 검사해야 한다면 검사 도구를 더하세요. 여러분의 키를 모르는 도구도 그 사실을 봐야 한다면, 명세가 구조를 두는 곳인 본문 링크와 이름이 정해진 경로 필드에 넣으세요. 짝이 되는 페이지는 [Markdown 본문만으로는 할 수 없었던 일](what-markdown-alone-cannot-do.md)입니다.
