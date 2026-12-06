---
type: Pitfall
title: 각주와 wikilink는 OKF에서 다른 의미입니다
description: OKF는 각주 레이블을 sources 항목을 가리키는 포인터로 읽으므로, 일반 각주를 쓰면 유효성 검사 도구가 경고를 냅니다. [[wikilinks]]는 링크로 취급하지 않습니다. 각주는 그대로 두고 wikilink는 쓰지 않기로 했으며, 끊어진 본문 링크는 오류가 아니라 정보로 보고합니다.
tags: [links, markdown, validation]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/footnotes-and-wikilinks.md
x-okfbp-source-sha256: "6e5f85d458c38ee9fd9de0f793eddb27cfed4e57b704d7e89dafeaef5c1ea25e"
---

# 각주와 wikilink는 OKF에서 다른 의미입니다

Markdown에서 흔히 쓰는 두 가지 방식은 OKF로 옮기면 잘 맞지 않습니다. 각주는 쓸 수 있지만, OKF는 그 레이블이 `sources`의 항목을 가리키기를 기대합니다. `[[wikilink]]`는 OKF에서 링크가 아닙니다. 페이지를 옮기기 전에 각각을 어떻게 할지 정하세요.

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

공식 유효성 검사 도구를 번들에 돌리자, 각주에 대응하는 `sources` 항목이 없다는 경고가 17건 나왔습니다. 17건 모두 방법 가이드 한 묶음에서 나왔습니다.

### wikilink

노트 도구에서 쓴 페이지는 흔히 `[[Page name]]`으로 링크합니다. 명세는 이 점을 분명히 합니다. 링크는 인라인 `[text](target)` 링크와 참조 스타일 링크이며, `[[wikilink]]`는 링크가 아닙니다(OKF v0.3 §6.1). 번들을 읽는 도구에는 대괄호가 글자 그대로 보일 뿐이고, 그 관계는 번들 그래프에 나타나지 않습니다(OKF v0.3 §6.4).

## 대응

**각주 17개는 그대로 두었습니다**. 유효한 Markdown이고 유효한 OKF입니다. 이 경고는 조언일 뿐 적합성 실패가 아닙니다. 모든 `.md` 파일의 frontmatter가 YAML 매핑으로 파싱되고 예약된 파일이 각자의 규칙을 따르면 번들은 적합합니다(OKF v0.3 §11). `sources`는 설계 페이지를 설명 대상 파일과 대조해 추적하는 번들 하나에서만 씁니다([원본을 따라 갱신해야 하는 페이지에만 신뢰 필드를 두세요](../trust/trust-fields-where-they-pay.md) 참고). 경고를 없애려고 방법 가이드에 `sources` 항목을 더했다면, 어느 도구도 읽지 않는 필드만 늘었을 것입니다.

**wikilink는 쓰지 않습니다**. 작성 가이드와 추적성 도구는 일반 Markdown 링크만 씁니다. 의사 결정 기록이나 용어집 항목 같은 참조 페이지로의 링크는 일반 본문 링크입니다.

**끊어진 본문 링크는 오류가 아니라 정보입니다**. 소비자는 끊어진 링크를 받아들여야 합니다(OKF v0.3 §6.1, §11). 존재하지 않는 페이지로 가는 본문 링크는 아직 쓰지 않은 지식을 가리키는 것일 수 있습니다. 그래서 추적성 도구는 이를 info 수준으로 보고하고 빌드를 실패시키지 않습니다. `superseded_by` 같은 경로 필드의 값이 깨졌을 때는 다릅니다. 이때는 검사가 실패합니다([superseded_by는 리포지토리가 아니라 페이지 기준 상대 경로로 쓰세요](superseded-by-needs-bundle-paths.md) 참고).

## 비용과 적용하지 말아야 할 경우

- 경고 17건은 유효성 검사를 돌릴 때마다 계속 나옵니다. 출력을 읽는 사람은 이 경고가 예상된 것임을 알아야 합니다. 팀이 모든 경고를 해야 할 일로 다룬다면 각주를 일반 문장이나 괄호로 바꾸세요.
- wikilink를 Markdown 링크로 바꾸려면 페이지 이름을 하나하나 경로로 해석해야 합니다.
- 어디서나 `sources`를 쓴다면 부연 설명용 각주가 모호해집니다. 독자가 인용과 주석을 구별할 수 없기 때문입니다. 그런 경우에는 각주를 인용에만 쓰세요.

## 근거

근거 수준은 `experienced`(경험)입니다. 각주 경고 수는 공식 유효성 검사 도구를 번들에 한 번 돌린 결과입니다. 경고 17건이며 모두 방법 가이드 한 묶음의 일반 각주에서 나왔습니다. wikilink 규칙과 끊어진 링크의 보고 수준은 명세 본문을 바탕으로 정한 설계 규칙입니다. wikilink가 많은 문서 모음을 옮겨 본 적은 없어서 그에 대한 수치는 없습니다.
