---
type: Policy
title: 모든 방법은 네 가지 근거 수준 중 하나를 밝히며, 어떤 페이지도 가진 것보다 높은 수준을 주장하지 않습니다
description: "이 가이드의 방법과 함정에는 모두 measured, experienced, anticipated, reasoned 중 하나가 frontmatter와 첫 줄에 붙습니다. 자료가 두 수준 사이에 있으면 페이지는 더 약한 쪽을 택합니다."
tags: [meta, evidence]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/evidence-levels.md
x-okfbp-source-sha256: "868cf1ab1e63f7e4522bd4ace1f7324890d41c551cfb4a42572f815c0a057436"
---

# 모든 방법은 네 가지 근거 수준 중 하나를 밝히며, 어떤 페이지도 가진 것보다 높은 수준을 주장하지 않습니다

이 가이드의 방법과 함정은 모두 자신의 근거가 얼마나 탄탄한지를 `measured`, `experienced`, `anticipated`, `reasoned` 중 하나로 알려 줍니다. 이 라벨은 페이지의 frontmatter에 있고, 맨 위 근처에서 말로도 반복됩니다. 그래서 그 페이지만 연 독자도 얼마나 믿어도 되는지 압니다.

## 네 가지 수준

| 수준 | 뜻 | 페이지에서 읽히는 모습 |
|---|---|---|
| `measured` | 실행해서 세었습니다. | "측정했습니다…" 뒤에 수치, 무엇을 셌는지, 어떤 규모에서, 몇 번 했는지가 이어집니다. |
| `experienced` | 우리에게 일어난 일이지만 세지는 않았습니다. | "…했을 때 일어난 일입니다." |
| `anticipated` | 문제가 올 것을 보고 피했습니다. 비용을 치른 적이 없으므로 그 비용을 증명할 수 없습니다. | "…를 예상했고, 그래서 …했습니다." |
| `reasoned` | 명세나 제1원리에서 끌어낸 논증입니다. | "명세는 …라고 하며, 이는 …를 뜻합니다." 절 번호가 붙습니다. |

수준은 우리에게 일어난 일에서 근거가 얼마나 탄탄한지에 따라 강한 쪽에서 약한 쪽으로 정렬되어 있습니다. `reasoned`는 명세에 대한 약한 주장이 아닙니다. [OKF 명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)가 무엇을 말하는지에 대한 진술은 절 단위로 인용되며 원문과 대조해 볼 수 있습니다. 실제로 무슨 일이 일어날지에 대한 근거로서만 약합니다.

## 라벨이 나타나는 곳

라벨은 frontmatter의 확장 키입니다. 이후의 OKF 버전은 `x-`로 시작하는 키를 정의하지 않으며, 명세는 생산자가 자신의 키를 `x-<producer>-<name>` 형태로 짓도록 요청합니다 (OKF v0.3 §4.1).

```markdown
---
type: Pitfall
title: Links are not dependencies
description: Treating every link between pages as a dependency multiplied our staleness warnings about 14 times. Keep links for reading and declare dependencies separately.
tags: [links, staleness]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---
```

- **`Practice`와 `Pitfall` 페이지는 반드시 수준을 달아야 합니다.** 무엇을 하라거나 하지 말라고 말하는 페이지입니다.
- **`Concept`, `Comparison`, `Playbook` 페이지는 무엇이 통하는지에 대해 주장할 때 수준을 답니다.** 예를 들어 이점과 비용을 다루는 페이지에는 `experienced`가 붙습니다.
- **`Overview`, `Reference`, `Policy` 페이지에는 수준을 달지 않습니다.** 명세를 설명하거나, 용어를 정의하거나, 이 가이드의 규칙을 정하는 페이지입니다.

본문의 첫 줄들은 같은 내용을 말로도 적으므로, 페이지를 일반 텍스트로 읽어도 수준이 남습니다.

## 수준을 정하는 규칙

**수준을 올리지 않습니다.** `anticipated` 문제를 실제로 일어난 일처럼 쓰지 않습니다. `experienced`인 일을 우리가 재지 않은 수치와 함께 쓰지 않습니다.

**의심스러우면 더 약한 수준을 택합니다.** 페이지의 바탕이 되는 자료가 두 수준 사이에 있으면 페이지는 더 약한 쪽을 택합니다. 측정한 부분과 측정하지 않은 부분이 섞인 페이지는 제목에 담긴 주장의 수준을 따르고, 본문은 어느 부분을 측정했는지 밝힙니다.

**측정은 한 팀의 측정입니다.** `measured` 페이지는 무엇을 셌는지, 어떤 규모에서, 몇 번 했는지를 밝히고, 여러분의 수치는 다를 수 있다고 말합니다. 법칙처럼 쓰지 않습니다. 약 3,000개 파일로 이루어진 문서 한 벌에서 센 값은 그곳에서 일어난 일을 말해 줍니다.

**규모는 반올림하고 비율은 그대로 둡니다.** 실제 시스템을 알아볼 수 있게 하는 수는 반올림합니다("참조 카드 약 1,000장"). 백분율, 비율, 시간은 측정한 그대로 적습니다(54.2%, 약 14배, 4.0~4.9초).

**측정하지 않은 것을 밝힙니다.** 한 번도 돌려 보지 않은 비교는 결과가 있는 것처럼 암시하지 않고 그렇다고 적습니다. 예를 들어 OKF를 검색 증강 생성과 비교하는 페이지는 둘을 서로 비교해 측정한 적이 없으므로 `reasoned`입니다. [OKF와 RAG](../compare/okf-and-rag.md)를 참고하세요.

**라벨이 아니라 근거를 바꿉니다.** 수준은 보고할 새 근거가 있을 때만 올라가며, 그때 페이지는 그 근거를 보고하도록 다시 쓰입니다.

## 관련 페이지

페이지를 어떻게 갱신하고 번역하는지는 [이 가이드를 관리하는 방법](how-this-guide-is-maintained.md)에 있습니다. 이 라벨을 쓰는 어조는 [어조](tone-of-voice.md)가 정합니다.
