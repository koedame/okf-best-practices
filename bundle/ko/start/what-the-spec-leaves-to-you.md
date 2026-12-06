---
type: Concept
title: 적합성의 조건은 두 가지이고, 관례는 직접 더해야 합니다
description: 번들은 frontmatter가 파싱되고 index.md와 log.md가 올바른 형태이면 OKF v0.3에 적합합니다. 타입 이름, 필수 키, 인덱스에 올릴 범위, 오래된 페이지의 판단, 관계 타입은 생산자가 정해야 하며, 번들이 쓸모 있는지는 이 선택에 달려 있습니다.
tags: [specification, conformance, conventions]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/what-the-spec-leaves-to-you.md
x-okfbp-source-sha256: "1cf3b613495d31952417fb3a52f10d16b6b2647da0285741b5dc63e48e91e511"
---

# 적합성의 조건은 두 가지이고, 관례는 직접 더해야 합니다

[번들](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)은 두 가지 조건이 성립하면 OKF v0.3에 적합합니다. 그 밖에 번들을 읽기 쉽게 만드는 일, 곧 어떤 타입을 두는지, 모든 페이지에 어떤 키를 넣는지, 모든 페이지를 인덱스에 올리는지는 모두 생산자가 정합니다.

이 페이지는 명세 본문에서 추론한 내용입니다. 명세가 말하는 것과 거기서 이끌어 낼 수 있는 것을 다룹니다. 명세가 열어 둔 부분은 이 가이드의 다른 페이지에서 다룹니다.

## 명세가 정하는 것

명세는 파일의 형태와 소비자가 허용해야 하는 것을 정합니다.

- **적합성**. 번들은 (1) 모든 `.md` 파일의 frontmatter가 YAML 매핑으로 파싱되고 (2) `index.md`와 `log.md`가 해당 절을 따르면 적합합니다(OKF v0.3 §11).
- **개념이란**. 예약된 이름이 아니고, frontmatter에 비어 있지 않은 `type`이 있는 `.md` 파일입니다(OKF v0.3 §3.2).
- **예약된 이름**. `index.md`와 `log.md`는 개념이 될 수 없습니다(OKF v0.3 §3.1).
- **frontmatter 구문**. 정확히 `---`인 줄 사이의 YAML 1.2 매핑입니다. 생산자는 파일을 편집할 때 알 수 없는 키를 그대로 두어야 합니다(OKF v0.3 §4, §4.1).
- **필수 키 하나**. 항상 필수인 키는 `type`뿐입니다(OKF v0.3 §4.1).
- **경로 해석**. `/`로 시작하는 경로는 번들 루트를 기준으로, 다른 경로는 파일의 디렉터리를 기준으로 해석합니다(OKF v0.3 §6).
- **status 값**. `draft`, `stable`, `deprecated`입니다. 알 수 없는 값은 stable로 취급하지 않습니다(OKF v0.3 §5.4).
- **trust tier**. 현재의 `verified` 이벤트로만 계산하며, unverified, machine-confirmed, human-reviewed 중 하나입니다(OKF v0.3 §5.3). `team:` 행위자는 human-reviewed에 이르지 못합니다(OKF v0.3 §7).
- **로그 제목**. `## YYYY-MM-DD` 형식이며 최신 날짜가 먼저 옵니다(OKF v0.3 §9).
- **허용 범위**. 소비자는 선택 필드 누락, 알 수 없는 타입, 알 수 없는 확장 키, 끊어진 링크, `index.md` 누락을 이유로 번들을 거부해서는 안 됩니다(OKF v0.3 §11).

![명세는 파일의 형태와 소비자의 허용 범위를 정하고, 번들을 읽기 쉽게 만드는 관례는 생산자에게 맡깁니다.](spec-decides-vs-leaves.svg)

## 명세가 열어 둔 것

| 질문 | 명세의 내용 | 이 가이드에서 다루는 곳 |
|---|---|---|
| 어떤 `type` 이름이 있는가? | 중앙 레지스트리는 없고, 소비자는 알 수 없는 타입을 받아들여야 합니다(OKF v0.3 §4.1) | [타입 어휘를 정하기](../frontmatter/fix-the-type-vocabulary.md), [템플릿의 type이 그대로 남은 경우](../frontmatter/template-type-left-behind.md) |
| `type` 외에 어떤 키가 필수인가? | `title`, `description`, `resource`, `tags`는 선택 사항입니다(OKF v0.3 §4.1) | [세 키를 필수로 하기](../frontmatter/require-three-keys.md) |
| 모든 개념이 인덱스에 나와야 하는가? | `index.md`는 모든 수준에서 선택 사항이고(OKF v0.3 §8), 없다고 거부해서는 안 됩니다(OKF v0.3 §11) | [모든 개념이 인덱스에서 닿도록 하기](../index-and-log/every-concept-reachable-from-an-index.md) |
| 페이지는 언제 오래된 것이 되는가? | `stale_after`는 선택 사항인 절대 시각입니다(OKF v0.3 §5.5). §4.1이나 §5의 키 중에 콘텐츠 해시를 담는 것은 없습니다 | [기록으로 찾는 오래된 페이지](../staleness/staleness-from-history.md), [stale_after인가 기록인가](../trust/stale-after-or-history.md) |
| 링크는 어떤 종류의 관계인가? | 링크에는 타입이 없습니다(OKF v0.3 §2). 타입이 있는 관계는 검토했지만 미루었습니다(OKF v0.3 §12.2) | [링크는 한 방향으로 쓰기](../links/write-links-in-one-direction.md), [범용 도구는 확장을 무시합니다](../limits/generic-tools-ignore-your-extensions.md) |
| 확장 접두사는 무엇으로 하는가? | 생산자는 키 이름을 `x-<producer>-<name>`으로 짓는 것이 좋습니다(OKF v0.3 §4.1). 생산자 이름은 직접 정합니다 | [접두사를 일찍 정하기](../extensions/choose-your-prefix-early.md) |
| 누가 사람 검토자로 인정되는가? | `human:`은 사람이 쓰거나 확인한 콘텐츠에 써야 합니다(OKF v0.3 §7). trust tier는 참고용이며 접근 제어가 아닙니다(OKF v0.3 §5.3) | [`team:`은 사람이 아닙니다](../trust/team-is-not-human.md), [사람의 확인이 뜻하는 것](../people/what-human-confirmation-means.md) |
| 어떤 `.md` 파일을 제외하는가? | `type`이 없는 파일은 건너뛰며 적합성에 영향을 주지 않습니다(OKF v0.3 §3.2) | [번들 바깥에 둘 것을 정하기](../adopt/decide-what-stays-outside.md), [제외에는 이유가 필요합니다](../adopt/exclusions-need-reasons.md) |
| 어떤 신뢰 필드를 채우는가? | §5는 모두 선택 사항입니다 | [신뢰 필드는 효과가 있는 곳에만](../trust/trust-fields-where-they-pay.md) |
| 규칙은 어떻게 강제하는가? | 명세는 적합성 외의 강제를 정의하지 않습니다 | [문장이 아니라 검사로 강제하기](../checks/enforce-with-checks-not-prose.md) |

## 적합한 번들도 쓰기 어려울 수 있습니다

명세에 따르면 소비자는 알 수 없는 타입, 끊어진 링크, `index.md` 누락을 받아들여야 합니다(OKF v0.3 §11). 그렇다면 개념의 절반이 어느 인덱스에도 없고, 같은 타입을 세 가지로 표기하고, 어느 페이지가 최신인지 알 수 없는 번들도 적합할 수 있습니다. 적합성은 소비자가 번들을 거부하는 일을 막아 줍니다. 읽는 사람이 번들에서 무언가를 찾을 수 있다는 약속은 아닙니다.

읽는 사람에게 도움이 되는 것, 예를 들어 조회표처럼 쓸 수 있는 인덱스는 생산자가 관례를 더하고 검사해야 생깁니다. 직접 관리하는 번들에 공식 유효성 검사 도구를 돌렸을 때 오류는 없었고, 겪은 문제는 모두 직접 정한 관례 쪽에 있었습니다. 이 측정은 [공식 유효성 검사 도구는 최저선입니다](../checks/the-official-validator-is-a-floor.md)에 있습니다.

이 점은 번들의 사본(번들 11개, 개념 약 1,700개)에서 직접 시험하기도 했습니다. 관례를 한 번에 하나씩 망가뜨리고, 사본마다 공식 유효성 검사 도구와 자체 검사 도구를 돌렸습니다.

| 사본에 가한 변경 | 공식 유효성 검사 도구: 오류 | 공식 유효성 검사 도구: 새 경고 | 자체 검사 도구: 문제 |
|---|---|---|---|
| 없음 | 0 | 없음 | 0 |
| 전체 인덱스 줄의 절반을 삭제 | 0 | 없음 | 약 800 |
| 하위 `index.md`를 모두 삭제 | 0 | 4(삭제한 파일로 가는 링크) | 약 1,100 |
| `type` 값의 3분의 2를 두 가지 방식으로 잘못 표기 | 0 | 없음 | 약 1,250 |
| 모든 개념에서 `title`과 `description`을 삭제 | 0 | 없음 | 약 1,700 |
| 페이지 사이의 상대 링크를 모두 끊음(링크 약 65개) | 0 | 약 40 | 0(상대 링크는 검사하지 않음) |
| 위의 변경을 모두 함께 | 0 | 약 40 | 약 4,300 |

모든 사본이 적합성을 유지했습니다. 반대로 파일 하나에서 두 조건 중 하나를 깨뜨렸을 때는(파싱되지 않는 frontmatter, 중복된 키, 하위 `index.md`의 frontmatter, 날짜가 아닌 로그 제목, `log.md`의 frontmatter) 유효성 검사 도구가 매번 정확히 오류 하나를 보고했습니다.

## 관례를 더하는 데 드는 비용

관례를 하나 더할 때마다 검사도 하나 필요합니다. 검사가 없으면 페이지가 늘수록 관례가 무너집니다. 관례는 적게 유지하세요. 1.0 이전에는 마이너 버전에서 호환성이 손상되는 변경이 있을 수 있으므로(OKF v0.3 §12), 관례는 `type`, `title`, `description`처럼 계속 바뀌지 않은 키 위에 세우는 편이 새로 생긴 필드 위에 세우는 것보다 유지 비용이 적게 듭니다. 버전 변경 기록은 [업그레이드 두 번에 호환성이 손상되는 변경 네 건](../versions/four-breaking-changes-in-two-upgrades.md)에 있습니다.

관례가 필요하지 않다면 OKF가 필요하지 않을 수도 있습니다. [OKF를 쓰지 않아도 되는 경우](when-not-to-use-okf.md)를 참고하세요.

## 근거

근거 수준은 `reasoned`(추론)입니다. OKF v0.3 본문에서 추론했고, 명세에 관한 서술마다 절 번호를 붙였습니다. "적합한 번들도 쓰기 어려울 수 있습니다"의 표는 측정한 결과입니다. 행마다 번들 사본 하나를 만들어 한 번씩 돌렸고, 공식 유효성 검사 도구는 한 버전을 썼습니다. 다른 유효성 검사 도구는 더 많은 경고를 낼 수 있습니다. 이 표는 유효성 검사 도구가 두 조건을 따른다는 것을 보여 주며, 명세 자체에 관한 서술은 계속 `reasoned`입니다. 다른 팀이 이 빈틈을 어떻게 채우는지는 조사하지 않았습니다. 표의 오른쪽 열이 가리키는 페이지는 직접 써 본 경험을 근거로 하며, 페이지마다 근거 수준을 밝혀 두었습니다.
