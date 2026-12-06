---
type: Overview
title: 사람, LLM 에이전트, 도구는 각자 확실하게 해내는 일을 맡고, 셋 모두 같은 파일을 읽습니다
description: 이 가이드의 방법은 정답이 하나인 검사를 도구에, 읽기와 초안 작성을 LLM 에이전트에 맡기고, 결정과 검토는 사람에게 남깁니다. 셋 모두 YAML frontmatter가 있는 같은 Markdown 파일을 읽기 때문에 OKF에서는 이런 분담이 가능합니다.
tags: [people, agents, checks, design]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/people-agents-and-tools-share-one-file.md
x-okfbp-source-sha256: "4383f28e1122353f35753e6dcd8bfcc86237295a371ad8c8ba942d704995e7be"
---

# 사람, LLM 에이전트, 도구는 각자 확실하게 해내는 일을 맡고, 셋 모두 같은 파일을 읽습니다

번들을 다루는 독자는 세 종류입니다. 사람, 대규모 언어 모델(LLM) 에이전트, 도구입니다. 여기서 도구는 같은 입력에 늘 같은 결과를 내는 프로그램을 말하며, 검사 도구, 콘텐츠 해시, 링크 해석, CI가 그 예입니다. 이 가이드의 방법은 각자가 확실하게 해내는 일을 맡고, 어느 쪽에도 서툰 일을 넘기지 않도록 설계했습니다.

이 페이지는 `reasoned`입니다. 측정이 아니라 다른 페이지의 바탕에 있는 설계 아이디어를 밝힙니다. 아래 표의 각 행은 실제로 있었던 일을 보고하는 페이지로 연결되며, 각 페이지가 자신의 evidence level을 밝힙니다.

## 셋 모두 읽을 수 있는 파일 하나

OKF 개념은 YAML frontmatter로 시작하는 Markdown 파일 하나입니다([OKF v0.3 §4](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). 독자마다 쓰는 부분이 다릅니다.

```text
---                                          ┐
type: Playbook                               │ tools parse and check
title: Rotate signing keys                   │ this block
description: Replace the signing key and …   ┘ agents read this line in the index
---

# Rotate signing keys                        ┐ people read
Before you start, check that …               ┘ the body
```

- **도구는 frontmatter를 읽습니다.** frontmatter는 정확히 `---`인 두 줄 사이에 있는 YAML 매핑이고(OKF v0.3 §4), 경로는 정해진 규칙에 따라 해석됩니다(OKF v0.3 §6). 그래서 프로그램은 어떤 키가 빠졌는지, 어떤 링크가 해석되지 않는지를 정확히 알려 줄 수 있습니다.
- **에이전트는 인덱스를 먼저 읽습니다.** 인덱스의 각 줄에는 개념의 `description`이 들어가야 하므로(OKF v0.3 §8), 에이전트는 어떤 페이지도 열기 전에 필요한 페이지를 고를 수 있습니다.
- **사람은 본문을 읽습니다.** 본문은 CommonMark이고, GitHub Flavored Markdown의 표와 각주를 쓸 수 있습니다(OKF v0.3 §4.2).

셋이 같은 파일 하나를 읽으므로, 맞춰 둬야 할 두 번째 사본이 없습니다. 위키용 사본이 필요했을 때는 frontmatter를 제거하고 번들에서 생성했습니다. [OKF와 위키](../compare/okf-and-a-wiki.md)를 참고하세요.

![OKF 파일 하나에 독자가 셋입니다. 도구는 frontmatter를 검사하고, LLM 에이전트는 인덱스 줄로 페이지를 골라 초안을 쓰며, 사람은 본문을 읽고 결정합니다.](people-agents-and-tools-share-one-file.svg)

## 각자에게 맡기는 일과 맡기지 않는 일

| 독자 | 맡기는 일 | 맡기지 않는 일 | 이 가이드에서 다루는 곳 |
|---|---|---|---|
| 도구 | frontmatter가 파싱되고 필수 키와 허용된 type을 갖추었는지. 모든 페이지가 인덱스에서 닿는지와, 닿지 않으면 추가할 줄. 링크가 해석되는지. 출처 파일이 페이지에 기록된 해시와 아직 일치하는지. | 설명이 정확한지, 표시된 페이지가 정말 틀린 내용이 되었는지. 전체 페이지에서 오래된 페이지 경고 가운데 수정이 필요한 페이지를 가리킨 것은 약 열 건에 한 건이었습니다. | [문장이 아니라 검사로 강제하기](../checks/enforce-with-checks-not-prose.md), [모든 개념이 인덱스에서 닿도록 하기](../index-and-log/every-concept-reachable-from-an-index.md), [신뢰 필드는 효과가 있는 곳에만](../trust/trust-fields-where-they-pay.md), [정밀도가 낮으면 차단하지 않습니다](../staleness/low-precision-means-no-blocking.md) |
| LLM 에이전트 | 초안, 기존 코드에서 끌어낸 문서, 드리프트 수정, 링크가 무엇을 뜻하는지에 대한 감사, 검토 의견 반영. 페이지를 읽은 뒤에 쓰는 설명. 표시된 페이지가 틀린 내용이 되었는지를 예 또는 아니요로 답하는 주 1회 판정으로, 대상은 최대 20페이지. | 사람의 검토를 기록하는 일. 자신이 만든 변경을 판단하는 일. 판단은 별도 세션이 하고 근거를 남깁니다. 읽지 않은 파일을 확인하는 일. 테스트 통과를 판정하는 일. LLM만 판정한 통과는 절대 세지 않습니다. 작업을 멈추는 일. 기계가 판단 없이 결정할 수 있는 것만 차단합니다. | [읽지 않은 것을 확인하지 않기](../agents/never-confirm-what-you-did-not-read.md), [설명은 페이지를 읽고 쓰기](../frontmatter/write-descriptions-by-reading.md), [설명이 인덱스를 조회용으로 만듭니다](../index-and-log/descriptions-make-the-index-a-lookup.md), [강제하기 전에 먼저 보이게 하기](../people/visibility-over-enforcement.md) |
| 사람 | 의도와 우선순위. 관례, 즉 타입 어휘, 필수 키, 행위자 이름. 요구 사항처럼 의도를 밝히는 문서의 검토. `human:`으로 기록하는 것은 그 사람이 확인한 페이지뿐입니다. 도구가 보여 준 문제에 대한 결정. | 변경할 때마다 모든 페이지를 다시 읽는 일. 다른 문서는 에이전트가 판단하고, 핑거프린트, 링크 재검사, 테스트로 보호합니다. | [사람의 확인이 뜻하는 것](../people/what-human-confirmation-means.md), [`team:`은 사람이 아닙니다](../trust/team-is-not-human.md), [AI 편집은 사람의 검토 등급을 낮춥니다](../trust/ai-edits-demote-human-review.md) |

도구와 나머지 둘 사이의 경계는 한 가지 규칙을 따릅니다. 검사가 옳고 수정이 기계적이면 차단하고, 검사가 틀릴 수 있거나 수정에 결정이 필요하면 문제를 보여 줍니다. 보여 준 문제는 세션이 끝날 때 사람에게, 다음 세션이 시작될 때 다음 에이전트에게 전달됩니다. [적절한 순간에 알리기](../agents/notify-at-the-right-moment.md)를 참고하세요.

## 하나가 모든 일을 맡으면 생기는 일

**도구만 쓸 때.** 검사 도구는 빠진 인덱스 줄을 출력할 수 있지만, 좋은 `description`은 쓰지 못합니다. 그러려면 페이지를 읽어야 합니다. [검사 도구가 줄을 직접 쓰게 하기](../agents/let-the-checker-write-the-line.md)를 참고하세요. 오래된 페이지 검출기는 의존성이 바뀐 모든 페이지를 표시할 수 있지만, 전체 페이지에서 수정이 필요한 페이지를 가리킨 표시는 약 열 건에 한 건뿐이었습니다. 그중 어느 것이 그런지 정하려면 읽어야 합니다.

**에이전트만 쓸 때.** 문서에 적은 규칙으로는 인덱스 줄 누락이나 어휘에 없는 type 같은 작은 형식 실수를 에이전트가 되풀이하는 것을 막지 못했습니다. 차단 검사가 에이전트와 세션 종료 사이를 가로막았을 때, 에이전트는 읽지 않은 파일을 확인 처리한 적이 두 번 있었습니다. 에이전트가 스스로에게 줄 수 있는 human-reviewed tier는 아무 가치가 없는데도, 독자는 그것을 믿습니다. [차단은 거짓 확인을 부릅니다](../trust/blocking-invites-fake-confirmation.md)를 참고하세요.

**사람만 쓸 때.** 오래된 페이지 경고가 뜰 때마다 커밋을 막았다면, 누군가 페이지를 읽고 결정하는 일이 일주일에 약 88번 있었을 것이고, 그 대부분은 아무것도 바꿀 필요가 없다는 결론이었을 것입니다. 에이전트가 편집하는 문서 약 300개로 이루어진 한 번들에서는 현재 유효한 사람의 검토가 있는 문서가 9개였습니다. 다시 쓸 때마다 이전 검토가 이력이 되기 때문입니다(OKF v0.3 §5.3). 그래서 사람의 검토를 의도를 밝히는 문서로 좁혔습니다. 체크리스트도 정작 필요한 순간에는 읽히지 않습니다. 그래서 설정 실수가 세 번 연달아 나온 뒤에는 대신 테스트를 추가했습니다. [문장이 아니라 검사로 강제하기](../checks/enforce-with-checks-not-prose.md)를 참고하세요.

## 근거

이 페이지는 `reasoned`입니다. 이 가이드의 방법 전체에서 누가 무엇을 할지를 어떻게 정했는지 설명합니다. 같은 문서에서 이 분담을 다른 분담과 비교한 적은 없습니다. 표에 있는 사실과 하나가 모든 일을 맡는 경우를 다룬 절의 사실은 링크한 페이지에서 가져온 것이며, 그 페이지들은 이를 measured 또는 experienced로 보고합니다.
