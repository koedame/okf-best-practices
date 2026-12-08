---
type: Pitfall
title: 각주와 wikilink는 OKF에서 다른 의미입니다
description: OKF는 각주 레이블을 sources 항목을 가리키는 포인터로 읽으므로, 일반 각주를 쓰면 유효성 검사 도구가 경고를 냅니다. [[wikilinks]]는 아예 링크로 취급하지 않으므로 어떤 검사도 보고하지 않습니다. 각주는 그대로 두었고, 위키에서 온 페이지에 남은 wikilink 약 650개를 찾았으며, 끊어진 본문 링크는 오류가 아니라 정보로 보고합니다.
tags: [links, markdown, validation]
x-okfbp-nav-title: "각주와 wikilink"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/footnotes-and-wikilinks.md
x-okfbp-source-sha256: "67d0194b7edc0e6513f829f3997aa01aef94504d7dc28bb8a014075330d3cfd4"
---

# 각주와 wikilink는 OKF에서 다른 의미입니다

Markdown에서 흔히 쓰는 두 가지 방식은 OKF로 옮기면 잘 맞지 않습니다. 각주는 쓸 수 있지만 OKF는 각주 레이블이 `sources`의 항목을 가리킨다고 보고 읽으며, `[[wikilink]]`는 OKF에서 아예 링크가 아닙니다. 페이지를 옮기기 전에 각각을 어떻게 할지 정하세요.

## 있었던 일

### 각주

[명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)는 본문에서 GFM 표와 `[^label]` 각주를 포함한 CommonMark를 허용합니다(OKF v0.3 §4.2). 다만 각주에는 정해진 역할이 있습니다. 주장의 출처를 밝히려면 `sources` 항목의 `id`를 각주 레이블로 씁니다(OKF v0.3 §4.2, §5.1).

```markdown
---
type: Reference
title: Request limits
sources:
  - id: api-docs
    resource: https://api.example.com/docs/limits
---

Each key may send 600 requests per minute.[^api-docs]

[^api-docs]: Rate limits section of the public API documentation.
```

방법 가이드 가운데 일부는 각주를 흔히 쓰는 방식대로 부연 설명에 썼습니다.

```markdown
Run the migration after 22:00.[^why]

[^why]: Fewer jobs are running then.
```

공식 유효성 검사 도구를 번들에 돌리자, 각주에 대응하는 `sources` 항목이 없다는 경고가 17건 나왔는데, 모두 방법 가이드 한 묶음에서 나온 것이었습니다.

### wikilink

노트 도구나 위키에서 쓴 페이지는 흔히 `[[Page name]]`으로 링크합니다. 명세는 이 점을 분명히 밝힙니다. 링크는 인라인 `[text](target)` 링크와 참조 스타일 링크이며, `[[wikilink]]`는 링크가 아닙니다(OKF v0.3 §6.1). 번들을 읽는 도구에는 대괄호가 글자 그대로 보일 뿐이고, 그 관계는 번들 그래프에 나타나지 않습니다(OKF v0.3 §6.4).

wikilink는 링크가 아니므로 끊어진 링크도 아닙니다. 공식 유효성 검사 도구는 아무것도 보고하지 않았고, 자체 검사 도구도 마찬가지였습니다. 작성 가이드가 일반 Markdown 링크만 허용하므로 wikilink는 없다고 여겼습니다. 그런데 검색해 보니 주요 번들의 파일 약 2,000개 중 15개에 wikilink가 약 24개, 추적성 번들의 파일 약 2,700개 중 약 200개에 약 630개가 있었습니다. 살펴본 wikilink는 모두 이 문법을 쓰는 작업 트래커의 위키에서 왔거나 그 위키에서도 함께 관리하는 페이지에 있었고, 위키 페이지를 제목으로 가리켰습니다.

## 대응

**각주 17개는 그대로 두었습니다**. 유효한 Markdown이자 유효한 OKF이며, 이 경고는 조언일 뿐 적합성 실패가 아닙니다. 모든 `.md` 파일의 frontmatter가 YAML 매핑으로 파싱되고 예약된 파일이 각자의 규칙을 따르면 번들은 적합합니다(OKF v0.3 §11). `sources`는 설계 페이지를 설명 대상 파일과 대조해 추적하는 번들 하나에서만 쓰므로([원본을 따라 갱신해야 하는 페이지에만 신뢰 필드를 두세요](../trust/trust-fields-where-they-pay.md) 참고), 경고를 없애려고 방법 가이드에 `sources` 항목을 더했다면 어느 도구도 읽지 않는 필드만 늘었을 것입니다.

**새 wikilink는 쓰지 않지만, 이 규칙으로 기존 wikilink까지 막지는 못했습니다**. 작성 가이드와 추적성 도구는 일반 Markdown 링크만 씁니다. 의사 결정 기록이나 용어집 항목 같은 참조 페이지로 가는 링크도 일반 본문 링크로 씁니다. 그래도 위키에서 온 페이지의 wikilink는 아직 남아 있습니다. 작성자에게 지키라고 한 규칙으로는 복사해 들어온 텍스트를 어쩌지 못하기 때문입니다. 위키에서 페이지를 옮긴다면 옮기는 작업의 일부로 `[[`를 검색하세요. 어떤 OKF 검사도 이를 찾아 주지 않습니다.

**끊어진 본문 링크는 오류가 아니라 정보입니다**. 소비자는 끊어진 링크를 받아들여야 합니다(OKF v0.3 §6.1, §11). 존재하지 않는 페이지로 가는 본문 링크는 아직 쓰지 않은 지식을 가리키는 것일 수 있으므로, 추적성 도구는 이를 info 수준으로만 알리고 빌드를 실패시키지 않습니다. 다만 `superseded_by` 같은 경로 필드의 값이 깨졌을 때는 검사를 실패시킵니다([superseded_by는 리포지토리가 아니라 페이지 기준 상대 경로로 쓰세요](superseded-by-needs-bundle-paths.md) 참고).

## 비용과 적용하지 말아야 할 경우

- 경고 17건은 유효성 검사를 돌릴 때마다 계속 나옵니다. 출력을 읽는 사람이 이 경고는 원래 나오는 것임을 알고 있어야 합니다. 팀이 모든 경고를 해야 할 일로 다룬다면 각주를 일반 문장이나 괄호로 바꾸세요.
- wikilink를 Markdown 링크로 바꾸려면 페이지 이름을 하나하나 경로로 해석해야 합니다. 찾아낸 wikilink는 아직 바꾸지 않았습니다.
- 모든 페이지에서 `sources`를 쓴다면, 부연 설명용 각주는 인용인지 주석인지 독자가 구별할 수 없게 됩니다. 그럴 때는 각주를 인용에만 쓰세요.

## 근거

근거 수준은 `measured`(측정)이며, 번들 한 벌에서 측정했습니다. 처음 돌렸을 때의 리포지토리와 지금의 리포지토리에 공식 v0.3 유효성 검사 도구를 다시 돌렸습니다. 두 번 모두 각주 경고는 17건이었고, 같은 묶음의 방법 가이드 17페이지에서 한 건씩 나왔습니다. 이어서 번들 하나의 사본에 각 경우의 예를 하나씩 차례로 넣었습니다. 부연 설명용 각주에서는 경고가 하나 나왔고, 레이블이 `sources`의 id와 일치하는 각주와 존재하는 페이지를 가리키는 `[[wikilink]]`에서는 경고가 없었으며, 존재하지 않는 페이지로 가는 일반 링크에서는 오류가 아니라 경고가 나왔습니다. wikilink는 리포지토리의 모든 Markdown 파일에서 코드 블록 밖을 텍스트로 검색해 집계하고, 번들의 종류별로 나누었습니다. 이 검사들은 매번 같은 결과가 나오는 검사이며, 각각 한 번씩 돌렸습니다. 끊어진 링크의 보고 수준은 명세 본문을 바탕으로 정한 설계 규칙입니다. 찾아낸 wikilink는 해석해 보지 않았으므로, 그중 몇 개가 번들 안의 페이지를 가리킬지는 모릅니다.
