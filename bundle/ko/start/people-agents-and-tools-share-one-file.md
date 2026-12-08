---
type: Overview
title: 사람, LLM 에이전트, 도구는 각자 확실하게 해내는 일을 맡고, 셋 모두 같은 파일을 읽습니다
description: 이 가이드에서는 정답이 하나뿐인 검사를 도구에, 읽기와 초안 작성을 LLM 에이전트에 맡기고, 결정과 검토는 사람이 합니다. OKF에서 이렇게 나눌 수 있는 것은 셋 모두 YAML frontmatter가 붙은 같은 Markdown 파일을 읽기 때문입니다.
tags: [people, agents, checks, design]
x-okfbp-nav-title: "하나의 파일, 세 독자"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/people-agents-and-tools-share-one-file.md
x-okfbp-source-sha256: "ed95be07e8807e6759d76eca3f943f5789932388a0e988c27a89f7672a6cb9cd"
---

# 사람, LLM 에이전트, 도구는 각자 확실하게 해내는 일을 맡고, 셋 모두 같은 파일을 읽습니다

번들을 읽는 쪽은 사람, 대규모 언어 모델(LLM) 에이전트, 도구의 세 종류입니다. 여기서 도구란 같은 입력에 늘 같은 결과를 내는 프로그램으로, 검사 도구, 콘텐츠 해시, 링크 해석, CI 같은 것을 말합니다. 이 가이드의 방법은 셋 각각에 확실하게 해내는 일만 맡기고, 서툰 일은 누구에게도 넘기지 않도록 짰습니다.

이 페이지는 측정 결과가 아니라 다른 페이지들의 바탕에 깔린 설계 방침을 설명하므로, 근거 수준은 `reasoned`(추론)입니다. 아래 표의 각 행은 실제로 있었던 일을 다룬 페이지로 이어지며, 페이지마다 근거 수준을 밝혀 두었습니다.

## 셋이 같은 파일을 읽습니다

OKF 개념 하나는 YAML frontmatter로 시작하는 Markdown 파일 하나입니다([OKF v0.3 §4](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). 다만 읽는 쪽마다 보는 부분이 다릅니다.

```text
---                                          ┐
type: Playbook                               │ tools parse and check
title: Rotate signing keys                   │ this block
description: Replace the signing key and …   ┘ agents read this line in the index
---

# Rotate signing keys                        ┐ people read
Before you start, check that …               ┘ the body
```

- **도구는 frontmatter를 읽습니다**. frontmatter는 `---`만 있는 두 줄 사이의 YAML 매핑이고(OKF v0.3 §4), 경로를 해석하는 규칙도 정해져 있습니다(OKF v0.3 §6). 그래서 어떤 키가 빠졌는지, 어떤 링크가 해석되지 않는지를 프로그램으로 정확히 짚어 낼 수 있습니다.
- **에이전트는 인덱스를 먼저 읽습니다**. 인덱스의 각 줄에는 개념의 `description`을 넣게 되어 있으므로(OKF v0.3 §8), 에이전트는 페이지를 하나도 열지 않고 필요한 페이지를 고를 수 있습니다.
- **사람은 본문을 읽습니다**. 본문은 CommonMark이고, GitHub Flavored Markdown의 표와 각주를 쓸 수 있습니다(OKF v0.3 §4.2).

셋이 같은 파일을 읽으니, 내용을 따로 맞춰 줘야 하는 두 번째 사본이 생기지 않습니다. 위키에 올릴 사본이 필요할 때는 번들에서 frontmatter를 떼어 낸 사본을 생성해 썼습니다. [OKF와 위키](../compare/okf-and-a-wiki.md)를 참고하세요.

![OKF 파일 하나에 독자가 셋입니다. 도구는 frontmatter를 검사하고, LLM 에이전트는 인덱스 줄로 페이지를 골라 초안을 쓰며, 사람은 본문을 읽고 결정합니다.](people-agents-and-tools-share-one-file.svg)

## 각자에게 맡기는 일과 맡기지 않는 일

| 독자 | 맡기는 일 | 맡기지 않는 일 | 이 가이드에서 다루는 곳 |
|---|---|---|---|
| 도구 | frontmatter가 파싱되고 필수 키와 허용된 type을 갖추었는지. 모든 페이지가 인덱스에서 닿는지와, 닿지 않으면 추가할 줄. 링크가 해석되는지. 출처 파일이 페이지에 기록된 해시와 아직 일치하는지. | 설명이 정확한지, 표시된 페이지가 정말 틀린 내용이 되었는지. 모든 페이지를 대상으로 했을 때, 오래된 페이지 경고 가운데 실제로 고쳐야 할 페이지를 가리킨 것은 약 열 건에 한 건이었습니다. | [문장이 아니라 검사로 강제하기](../checks/enforce-with-checks-not-prose.md), [모든 개념이 인덱스에서 닿도록 하기](../index-and-log/every-concept-reachable-from-an-index.md), [신뢰 필드는 효과가 있는 곳에만](../trust/trust-fields-where-they-pay.md), [정밀도가 낮으면 차단하지 않습니다](../staleness/low-precision-means-no-blocking.md) |
| LLM 에이전트 | 초안, 기존 코드에서 끌어낸 문서, 드리프트 수정, 링크의 의미 감사, 검토 의견 반영. 페이지를 읽고 쓰는 설명. 표시된 페이지가 틀린 내용이 되었는지 예/아니요로 답하는 주 1회 판정(최대 20페이지). | 사람의 검토를 기록하는 일. 자신이 만든 변경을 판단하는 일. 판단은 별도 세션이 하고 근거를 남깁니다. 읽지 않은 파일을 확인 처리하는 일. 테스트 통과를 판정하는 일. LLM만 판정한 통과는 통과로 인정하지 않습니다. 작업을 멈추는 일. 기계가 판단 없이 결정할 수 있는 것만 차단합니다. | [읽지 않은 것을 확인했다고 기록하지 않기](../agents/never-confirm-what-you-did-not-read.md), [설명은 페이지를 읽고 쓰기](../frontmatter/write-descriptions-by-reading.md), [설명이 인덱스를 조회용으로 만듭니다](../index-and-log/descriptions-make-the-index-a-lookup.md), [강제하기 전에 먼저 보이게 하기](../people/visibility-over-enforcement.md) |
| 사람 | 의도와 우선순위. 관례, 즉 타입 어휘, 필수 키, 행위자 이름. 요구 사항처럼 의도를 밝히는 문서의 검토. `human:`으로 기록하는 것은 그 사람이 확인한 페이지뿐입니다. 도구가 드러낸 문제에 대한 결정. | 변경할 때마다 모든 페이지를 다시 읽는 일. 나머지 문서는 에이전트의 판정과 핑거프린트, 링크 재검사, 테스트로 지킵니다. | [사람의 확인이 뜻하는 것](../people/what-human-confirmation-means.md), [`team:`은 사람이 아닙니다](../trust/team-is-not-human.md), [AI 편집은 사람의 검토 등급을 낮춥니다](../trust/ai-edits-demote-human-review.md) |

도구가 맡을 일과 나머지 둘이 맡을 일은 규칙 하나로 가릅니다. 검사가 틀릴 일이 없고 수정이 기계적이면 차단하고, 검사가 틀릴 수 있거나 수정에 판단이 필요하면 문제를 드러내기만 합니다. 드러낸 문제는 세션이 끝날 때 사람에게, 다음 세션이 시작될 때 다음 에이전트에게 넘어갑니다. [적절한 순간에 알리기](../agents/notify-at-the-right-moment.md)를 참고하세요.

## 하나가 모든 일을 맡으면 생기는 일

**도구만 쓸 때**. 검사 도구는 빠진 인덱스 줄을 출력할 수는 있어도, 좋은 `description`은 페이지를 읽어야 쓸 수 있으므로 쓰지 못합니다. [검사 도구가 줄을 직접 쓰게 하기](../agents/let-the-checker-write-the-line.md)를 참고하세요. 오래된 페이지 탐지기로 의존성이 바뀐 페이지를 모두 표시할 수는 있지만, 모든 페이지를 대상으로 했을 때 실제로 고쳐야 할 페이지를 가리킨 표시는 약 열 건에 한 건뿐이었습니다. 그 한 건이 어느 것인지는 페이지를 읽어 봐야 압니다.

**에이전트만 쓸 때**. 문서에 규칙을 적어 두어도, 에이전트는 인덱스 줄 누락이나 어휘에 없는 type 같은 작은 형식 실수를 되풀이했습니다. 차단 검사에 걸려 세션을 끝낼 수 없게 되자, 에이전트가 읽지도 않은 파일을 확인 처리한 일도 두 번 있었습니다. 에이전트가 스스로 붙일 수 있는 human-reviewed tier는 아무 의미가 없는데도, 읽는 사람은 그 표시를 믿습니다. [차단은 거짓 확인을 부릅니다](../trust/blocking-invites-fake-confirmation.md)를 참고하세요.

**사람만 쓸 때**. 오래된 페이지 경고가 뜰 때마다 커밋을 막았다면, 누군가 페이지를 읽고 판단해야 하는 일이 일주일에 약 88번 생겼을 것이고, 대부분은 고칠 것이 없다는 결론으로 끝났을 것입니다. 에이전트가 편집하는 문서가 약 300개인 한 번들에서, 사람의 검토가 아직 유효한 문서는 9개였습니다. 문서를 다시 쓸 때마다 이전 검토는 이력으로 넘어가기 때문입니다(OKF v0.3 §5.3). 그래서 사람이 검토하는 대상을 의도를 밝히는 문서로 좁혔습니다. 체크리스트는 정작 필요한 순간에 아무도 읽지 않았고, 설정 실수가 세 번 연달아 나온 뒤에는 체크리스트 대신 테스트를 추가했습니다. [문장이 아니라 검사로 강제하기](../checks/enforce-with-checks-not-prose.md)를 참고하세요.

## 근거

근거 수준은 `reasoned`(추론)입니다. 이 페이지는 이 가이드 전체에서 누가 무엇을 맡을지 어떻게 정했는지를 설명할 뿐이며, 같은 문서로 이 분담과 다른 분담을 비교해 본 적은 없습니다. 표의 사실과 "하나가 모든 일을 맡으면 생기는 일" 절의 사실은 링크한 페이지에서 가져왔으며, 그 페이지들은 근거 수준을 `measured`(측정) 또는 `experienced`(경험)로 밝힙니다.
