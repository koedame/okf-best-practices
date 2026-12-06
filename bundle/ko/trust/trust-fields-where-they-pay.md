---
type: Practice
title: 출처를 따라가야 하는 페이지에만 신뢰 필드를 두세요
description: 약 215개 페이지 전체에 sources와 콘텐츠 해시를 추가해 보았지만, 버전 이력이 이미 찾아낸 것 외에는 아무것도 찾지 못했고 무작위로 뽑은 경고 40건의 표본 중 36건은 고칠 필요가 없었습니다. 우리는 설정 파일 11개를 추적하는 설계 페이지 17개의 번들 하나에만 sources, generated, verified를 두었으며, 그 파일 중 하나가 바뀌었는데 그 페이지가 바뀌지 않으면 테스트가 실패합니다.
tags: [trust, sources, staleness, measurement]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/trust-fields-where-they-pay.md
x-okfbp-source-sha256: "c471747fd1e8a7a9f4e797e7d30ae85bb77ebd1f06b61e5ef0eba4d4cddd65d5"
---

# 출처를 따라가야 하는 페이지에만 신뢰 필드를 두세요

OKF의 출처와 신뢰 필드는 선택 사항입니다. 도구가 그것을 근거로 동작하는 곳에는 쓰고, 그 밖에서는 쓰지 마세요. 우리 페이지에서는 모든 곳에 두어도 버전 이력이 이미 주던 것 이상은 얻지 못했습니다.

## 명세가 정의하는 것

[명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)의 이 부분에 있는 것은 모두 선택 사항입니다(OKF v0.3 §5).

| 키 | 명세의 내용 |
|---|---|
| `sources` | 목록입니다. 각 항목에는 `resource`가 필요합니다. 따라갈 수 있는 URL이나 번들 안의 경로, 또는 따라갈 수 없는 범위에 대한 설명입니다. `id`, `title`, `author`, `usage_count`, `last_modified`는 선택 사항입니다. 출처는 점수가 아니라 신호를 담습니다. 주장 하나의 출처를 밝히려면 그 `id`를 각주 레이블로 씁니다. (§5.1) |
| `generated` | `{ by, at }`이며 `by`가 필수입니다. `generated.at`은 콘텐츠의 마지막 의미 있는 변경입니다. 공백, 서식, 링크 수정은 이를 갱신하지 않습니다. (§5.2) |
| `verified` | `{ by, at }` 이벤트의 목록이며 두 키 모두 필수입니다. 둘 중 하나라도 없는 이벤트는 무시됩니다. 이벤트 하나는 매핑으로 써도 됩니다. (§5.2) |
| trust tier | 유효한 `verified` 이벤트로 계산합니다. [팀 행위자는 사람의 검토가 될 수 없으니 행위자 이름을 먼저 정하세요](team-is-not-human.md)를 참고하세요. (§5.3) |
| `status`, `stale_after` | 수명 주기입니다. [draft, stable, deprecated만 쓰고 엄격한 규칙은 stable에만 적용하세요](three-status-values.md)와 [검토 날짜가 실제로 있을 때만 stale_after를 쓰고, staleness는 이력에서 읽으세요](stale-after-or-history.md)를 참고하세요. (§5.4, §5.5) |

시각은 RFC 3339 date-time이거나 전체 날짜입니다. 오프셋이 없는 date-time은 유효하지 않으며, `generated.at`과 `verified[].at`은 date-time으로 쓰는 것을 권장합니다(OKF v0.3 §5). 콘텐츠 해시를 위한 키는 없습니다. 해시는 `x-<producer>-<name>` 형식의 확장 키에 둡니다(OKF v0.3 §4.1).

## 무슨 일이 있었나

우리는 방법 가이드가 자신이 설명하는 스크립트와 설정보다 뒤처지는 시점을 알고 싶었습니다. 생각한 방법 하나는 모든 페이지에 의존하는 파일마다 해시를 두고, 해시가 더 이상 맞지 않으면 그 페이지를 표시하는 것이었습니다.

약 5개월 치 이력(커밋 약 2,200개)으로 이를 시험했습니다. 모든 페이지에 해시와 함께 `sources`를 추가하려면 약 215개 페이지를 건드려야 했고 frontmatter가 약 3,800줄 늘어났습니다. 결과는 다음과 같습니다.

- 각 페이지의 마지막 편집은 버전 이력에서, 의존 대상은 본문에 있는 파일 경로에서 가져오는 탐지기가 같은 후보를 만들어 냈습니다. frontmatter의 해시는 그 탐지기가 이미 찾아낸 것 외에 아무것도 더하지 못했습니다.
- 약 1,900건의 경고 가운데 무작위로 40건을 뽑아 읽었습니다. 네 건(10%)이 잘못되었거나 불완전해진 텍스트를 가리켰습니다. 나머지 90%는 고칠 필요가 없었습니다.

그래서 그 페이지들에는 신뢰 필드를 추가하지 않았습니다.

며칠 뒤 다른 곳에서 반대 문제가 생겼습니다. 서비스를 한 머신에서 다른 머신으로 옮기는 동안, 어떤 상태가 어디에 있고 누가 읽는지를 한곳에서 보여 주는 것이 없었기 때문에 세 번의 변경이 각각 다른 구성 요소가 읽는 설정이나 레코드를 놓쳤습니다. 이 경우에는 페이지와 파일을 긴밀하게 잇고 그 연결을 강제하는 데 비용을 들일 가치가 있었습니다.

## 우리가 한 일

신뢰 필드는 번들 하나에만 두었습니다. 시스템의 구성을 설명하는 설계 페이지 17개입니다. 각 페이지는 자신이 근거로 삼는 설정 파일을 나열하고, 해시는 확장 키에 둡니다.

```yaml
---
type: Design Record
title: Where job state lives
description: Which machine holds each queue and lock, and which services read them.
sources:
  - id: compose
    resource: https://git.example.com/acme/ops/blob/main/compose.yaml
    x-acme-sha256: "4be1c07f9a2d3e58"
generated: { by: "team:acme", at: "<time of last meaningful change>" }
verified:
  - { by: "team:acme", at: "<time of last check>" }
---
```

이 방식은 두 가지 규칙으로 돌아갑니다.

- **정해진 목록에 있는 설정 파일 11개는 모두 어느 한 페이지의 `sources`에 나와야 합니다.** 페이지가 없는 새 구조 파일이 생기면 테스트가 실패합니다.
- **목록의 파일이 바뀌었는데 그 페이지의 해시가 맞지 않으면 전체 테스트 스위트가 실패합니다.** 해결 방법은 페이지를 다시 읽고, 고치고, 우리 스탬프 명령으로 기록하고, `log.md`에 한 줄을 추가하는 것입니다.

![신뢰 필드는 불일치가 작업을 멈춰야 하는 곳에만 들어갔습니다.](trust-fields-where-they-pay.svg)

다른 모든 번들은 `type`, `title`, `description`만 갖고 신뢰 필드는 없습니다. 그 번들의 staleness는 버전 이력에서 가져옵니다. [검토 날짜가 실제로 있을 때만 stale_after를 쓰고, staleness는 이력에서 읽으세요](stale-after-or-history.md)를 참고하세요.

## 비용과 하지 말아야 할 때

- 목록에 있는 파일에 주석만 바꿔도 테스트가 실패합니다. 그러면 페이지를 다시 읽고 스탬프를 찍어야 합니다. 우리는 이를 받아들였습니다. 17개 중 1개를 다시 읽는 것은 싸고, 우리는 "대개"가 아니라 "항상"을 원했습니다.
- 해시가 없는 페이지는 그 자체로는 검사할 수 없습니다. 페이지 하나를 이력에 접근할 수 없는 다른 조직이나 도구에 넘기면, 그 페이지에는 최신 상태라는 증거가 없습니다. 그런 필요가 생기면 그 페이지에 해시와 함께 `sources`를 추가하세요.
- 페이지가 버전 관리 아래 있지 않다면 이력이 필드를 대신할 수 없으며, 위의 비교도 적용되지 않습니다.

## 근거

`measured` 단계이며, 한 번 측정했습니다. 약 5개월간 커밋 약 2,200개, 페이지 약 215개를 한 번 다시 돌린 결과와, 무작위로 뽑은 경고 40건의 표본입니다. 당시 페이지는 OKF v0.2를 따르고 있었습니다. 설계 번들의 규칙은 `experienced`입니다. 그 뒤로 계속 적용되고 있으며, 목록의 파일이 바뀌면 테스트가 실패합니다. 여러분의 수치는 자주 바뀌는 파일의 내용을 다시 적은 페이지가 얼마나 많은지에 따라 달라질 것입니다.
