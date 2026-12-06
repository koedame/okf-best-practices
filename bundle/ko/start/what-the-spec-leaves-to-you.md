---
type: Concept
title: 적합성은 두 가지 조건이고, 관례는 여러분이 더해야 합니다
description: 번들은 frontmatter가 파싱되고 index.md와 log.md가 올바른 형태이면 OKF v0.3에 적합합니다. 타입 이름, 필수 키, 인덱스 포함 범위, 오래됨, 관계 타입은 여러분에게 맡겨져 있고, 이 선택이 번들이 쓸모 있는지를 결정합니다.
tags: [specification, conformance, conventions]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/what-the-spec-leaves-to-you.md
x-okfbp-source-sha256: "d22ea1a0f582cf133eaa0e9a729f4c81e49fedf77df5060d888f6e0855c60373"
---

# 적합성은 두 가지 조건이고, 관례는 여러분이 더해야 합니다

[번들](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)은 두 가지 조건이 성립하면 OKF v0.3에 적합합니다. 번들을 읽기 쉽게 만드는 것은 모두 생산자에게 맡겨져 있습니다. 어떤 타입이 있는지, 모든 페이지가 어떤 키를 갖는지, 모든 페이지가 인덱스에 나오는지가 그렇습니다.

이 페이지는 명세 본문에서 추론한 것입니다. 명세가 무엇을 말하고 거기서 무엇이 따라 나오는지를 다룹니다. 이 가이드의 다른 페이지는 명세가 열어 둔 부분을 다룹니다.

## 명세가 정하는 것

명세는 파일의 형태와 소비자가 허용해야 하는 것을 정합니다.

- **적합성.** 번들은 (1) 모든 `.md` 파일의 frontmatter가 YAML 매핑으로 파싱되고 (2) `index.md`와 `log.md`가 해당 절을 따르면 적합합니다(OKF v0.3 §11).
- **개념이란.** 예약된 이름이 아니고, frontmatter에 비어 있지 않은 `type`이 있는 `.md` 파일입니다(OKF v0.3 §3.2).
- **예약된 이름.** `index.md`와 `log.md`는 개념이 될 수 없습니다(OKF v0.3 §3.1).
- **frontmatter 구문.** 정확히 `---`인 줄 사이의 YAML 1.2 매핑입니다. 생산자는 파일을 편집할 때 알 수 없는 키를 그대로 두어야 합니다(OKF v0.3 §4, §4.1).
- **필수 키 하나.** 항상 필수인 키는 `type`뿐입니다(OKF v0.3 §4.1).
- **경로 해석.** `/`로 시작하는 경로는 번들 루트를 기준으로, 다른 경로는 파일의 디렉터리를 기준으로 해석합니다(OKF v0.3 §6).
- **status 값.** `draft`, `stable`, `deprecated`입니다. 알 수 없는 값은 stable로 취급하지 않습니다(OKF v0.3 §5.4).
- **trust tier.** 현재의 `verified` 이벤트로만 계산하며, unverified, machine-confirmed, human-reviewed 중 하나입니다(OKF v0.3 §5.3). `team:` 행위자는 human-reviewed에 이르지 못합니다(OKF v0.3 §7).
- **로그 제목.** `## YYYY-MM-DD` 형식이며 최신 날짜가 먼저 옵니다(OKF v0.3 §9).
- **허용 범위.** 소비자는 선택 필드 누락, 알 수 없는 타입, 알 수 없는 확장 키, 끊어진 링크, `index.md` 누락을 이유로 번들을 거부해서는 안 됩니다(OKF v0.3 §11).

![명세는 파일의 형태와 소비자의 허용 범위를 정하고, 번들을 읽기 쉽게 만드는 관례는 생산자에게 맡깁니다.](spec-decides-vs-leaves.svg)

## 명세가 열어 둔 것

| 질문 | 명세의 내용 | 이 가이드에서 다루는 곳 |
|---|---|---|
| 어떤 `type` 이름이 있는가? | 중앙 레지스트리는 없고, 소비자는 알 수 없는 타입을 받아들여야 합니다(OKF v0.3 §4.1) | [타입 어휘를 정하기](../frontmatter/fix-the-type-vocabulary.md), [템플릿의 type이 그대로 남은 경우](../frontmatter/template-type-left-behind.md) |
| `type` 외에 어떤 키가 필수인가? | `title`, `description`, `resource`, `tags`는 선택 사항입니다(OKF v0.3 §4.1) | [세 키를 필수로 하기](../frontmatter/require-three-keys.md) |
| 모든 개념이 인덱스에 나와야 하는가? | `index.md`는 모든 수준에서 선택 사항이고(OKF v0.3 §8), 없다고 거부해서는 안 됩니다(OKF v0.3 §11) | [모든 개념에 인덱스로 닿을 수 있게 하기](../index-and-log/every-concept-reachable-from-an-index.md) |
| 페이지는 언제 오래된 것이 되는가? | `stale_after`는 선택 사항인 절대 시각입니다(OKF v0.3 §5.5). §4.1이나 §5의 키 중에 콘텐츠 해시를 담는 것은 없습니다 | [기록으로 찾는 오래된 페이지](../staleness/staleness-from-history.md), [stale_after인가 기록인가](../trust/stale-after-or-history.md) |
| 링크는 어떤 종류의 관계인가? | 링크에는 타입이 없습니다(OKF v0.3 §2). 타입이 있는 관계는 검토했지만 미루었습니다(OKF v0.3 §12.2) | [링크는 한 방향으로 쓰기](../links/write-links-in-one-direction.md), [범용 도구는 확장을 무시합니다](../limits/generic-tools-ignore-your-extensions.md) |
| 확장 접두사는 무엇으로 하는가? | 생산자는 키 이름을 `x-<producer>-<name>`으로 짓는 것이 좋습니다(OKF v0.3 §4.1). 생산자 이름은 여러분이 정합니다 | [접두사를 일찍 정하기](../extensions/choose-your-prefix-early.md) |
| 누가 사람 검토자로 인정되는가? | `human:`은 사람이 쓰거나 확인한 콘텐츠에 써야 합니다(OKF v0.3 §7). trust tier는 참고용이며 접근 제어가 아닙니다(OKF v0.3 §5.3) | [team:은 사람이 아닙니다](../trust/team-is-not-human.md), [사람의 확인이 뜻하는 것](../people/what-human-confirmation-means.md) |
| 어떤 `.md` 파일을 제외하는가? | `type`이 없는 파일은 건너뛰며 적합성에 영향을 주지 않습니다(OKF v0.3 §3.2) | [바깥에 둘 것을 정하기](../adopt/decide-what-stays-outside.md), [제외에는 이유가 필요합니다](../adopt/exclusions-need-reasons.md) |
| 어떤 신뢰 필드를 채우는가? | §5는 모두 선택 사항입니다 | [효과가 있는 곳에 신뢰 필드 쓰기](../trust/trust-fields-where-they-pay.md) |
| 규칙은 어떻게 강제하는가? | 명세는 적합성 외의 강제를 정의하지 않습니다 | [문장이 아니라 검사로 강제하기](../checks/enforce-with-checks-not-prose.md) |

## 적합한 번들도 쓰기 어려울 수 있습니다

명세에 따르면 소비자는 알 수 없는 타입, 끊어진 링크, `index.md` 누락을 받아들여야 합니다(OKF v0.3 §11). 여기서 알 수 있는 것은, 개념의 절반이 어느 인덱스에도 나오지 않고, 같은 타입이 세 가지로 표기되고, 어느 페이지가 최신인지 알 수 없는 번들도 적합할 수 있다는 점입니다. 적합성은 소비자가 번들을 거부하는 일을 막아 줍니다. 읽는 사람이 번들에서 무언가를 찾을 수 있다는 약속은 아닙니다.

읽는 사람에게 도움이 되는 부분, 곧 조회표처럼 읽을 수 있는 인덱스는 생산자가 더하고 검사하는 관례에서 나옵니다. 공식 유효성 검사 도구를 우리 번들에 돌렸을 때 오류는 나오지 않았고, 우리가 겪은 문제는 모두 우리 관례에 있었습니다. 이 측정은 [공식 유효성 검사 도구는 최저선입니다](../checks/the-official-validator-is-a-floor.md)에 있습니다.

## 관례를 더하는 데 드는 비용

더한 관례마다 검사가 필요하며, 없으면 페이지가 늘면서 관례가 무너집니다. 관례의 수를 작게 유지하십시오. 1.0 이전에는 마이너 버전에서 호환성이 손상되는 변경이 있을 수 있으므로(OKF v0.3 §12), `type`, `title`, `description`처럼 안정적으로 유지된 키 위에 세운 관례가, 더 새로운 필드 위에 세운 관례보다 유지하는 비용이 낮습니다. 버전 변경 기록은 [두 번의 업그레이드에 네 번의 호환성 손상 변경](../versions/four-breaking-changes-in-two-upgrades.md)에 있습니다.

관례가 필요하지 않다면 OKF가 필요하지 않을 수도 있습니다. [OKF를 쓰지 않아도 되는 경우](when-not-to-use-okf.md)를 참고하십시오.

## 근거

이 페이지의 evidence level은 `reasoned`입니다. 명세에 대한 각 서술에 절 번호를 붙여, OKF v0.3 본문에서 추론했습니다. 다른 팀이 빈틈을 어떻게 채우는지는 조사하지 않았습니다. 표의 오른쪽 열은 우리가 직접 쓴 경험에서 근거를 얻은 페이지를 가리키며, 각 페이지가 자신의 수준을 밝힙니다.
