---
type: Policy
title: 모든 실천 방법은 네 가지 근거 수준 중 하나를 밝히며, 실제 근거보다 높은 수준을 내세우지 않습니다
description: "이 가이드의 실천 방법과 함정에는 모두 measured, experienced, anticipated, reasoned 중 하나를 frontmatter와 본문 첫머리에 적습니다. 근거가 두 수준 사이에 걸치면 더 낮은 수준을 적습니다."
tags: [meta, evidence]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/evidence-levels.md
x-okfbp-source-sha256: "c648ac633d585b850bfe657d6977cb2e3fb6cc9e901a5351d0bb4d874f753f50"
---

# 모든 실천 방법은 네 가지 근거 수준 중 하나를 밝히며, 실제 근거보다 높은 수준을 내세우지 않습니다

이 가이드의 실천 방법과 함정은 모두 근거가 얼마나 탄탄한지를 `measured`, `experienced`, `anticipated`, `reasoned` 중 하나로 밝힙니다. 이 라벨은 frontmatter에 적고, 본문 첫머리에서도 말로 한 번 더 밝힙니다. 그래서 그 페이지 하나만 연 독자도 내용을 어디까지 믿어도 되는지 알 수 있습니다.

## 네 가지 수준

| 수준 | 뜻 | 본문에서 쓰는 표현 |
|---|---|---|
| `measured` (측정) | 직접 실행해 보고 수치를 측정했습니다. | "측정해 보니…" 뒤에 수치, 측정 대상, 규모, 시행 횟수를 적습니다. |
| `experienced` (경험) | 실제로 겪은 일입니다. 수치는 측정하지 않았습니다. | "…했을 때 이런 일이 있었습니다." |
| `anticipated` (예측) | 문제가 생길 것으로 예측하고 미리 피했습니다. 실제 피해가 없었으므로, 그대로 두었을 때의 손실은 보여 줄 수 없습니다. | "…할 것으로 예상해 …했습니다." |
| `reasoned` (추론) | 명세나 기본 원칙에서 이끌어 낸 판단입니다. | "명세에 따르면 …이므로 …입니다." 절 번호를 함께 적습니다. |

표는 실제로 일어난 일에 근거가 얼마나 단단히 기대고 있는지를 기준으로, 강한 수준에서 약한 수준 순서로 놓았습니다. `reasoned`라고 해서 명세에 관한 주장이 약하다는 뜻은 아닙니다. [OKF 명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)의 내용에 관한 서술은 절 번호와 함께 인용하므로 원문과 대조할 수 있습니다. 실무에서 실제로 어떤 일이 일어날지에 대한 근거로서만 약합니다.

## 라벨을 적는 곳

라벨은 frontmatter의 확장 키입니다. 앞으로 나올 OKF 버전은 `x-`로 시작하는 키를 정의하지 않으며, 명세는 생산자가 자체 키를 `x-<producer>-<name>` 형식으로 짓도록 요청합니다(OKF v0.3 §4.1).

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

- **`Practice`와 `Pitfall` 페이지에는 반드시 수준을 적습니다**. 무엇을 하라, 하지 말라고 권하는 페이지이기 때문입니다.
- **`Concept`, `Comparison`, `Playbook` 페이지는 무엇이 효과가 있는지 주장할 때 수준을 적습니다**. 예를 들어 이점과 비용을 다루는 페이지는 `experienced`입니다.
- **`Overview`, `Reference`, `Policy` 페이지에는 수준을 적지 않습니다**. 명세를 설명하거나, 용어를 정의하거나, 이 가이드의 규칙을 정하는 페이지입니다.

본문 첫머리에도 같은 내용을 말로 적으므로, 페이지를 일반 텍스트로 읽어도 수준을 알 수 있습니다.

## 수준을 정하는 규칙

**수준을 부풀리지 않습니다**. `anticipated` 문제를 실제로 겪은 일처럼 쓰지 않습니다. `experienced`인 일에 측정하지 않은 수치를 붙이지 않습니다.

**애매하면 낮은 수준을 적습니다**. 근거 자료가 두 수준 사이에 걸치면 더 낮은 수준을 적습니다. 측정한 부분과 측정하지 않은 부분이 섞인 페이지는 제목이 주장하는 내용의 수준을 따르고, 어느 부분을 측정했는지는 본문에 밝힙니다.

**측정 결과는 한 팀의 결과입니다**. `measured` 페이지는 무엇을, 어떤 규모에서, 몇 번 측정했는지 밝히고, 독자의 환경에서는 수치가 다를 수 있다고 적습니다. 법칙처럼 쓰지 않습니다. 약 3,000개 파일로 이루어진 문서 한 벌에서 얻은 수치는 그 문서에서 일어난 일을 보여 줄 뿐입니다.

**규모는 반올림하고 비율은 그대로 적습니다**. 실제 시스템을 짐작할 수 있게 하는 수는 반올림합니다("참조 카드 약 1,000장"). 백분율, 비율, 시간은 측정값 그대로 적습니다(54.2%, 약 14배, 4.0~4.9초).

**측정하지 않은 것은 측정하지 않았다고 밝힙니다**. 실제로 돌려 본 적 없는 비교는 결과가 있는 것처럼 쓰지 않고, 돌려 보지 않았다고 적습니다. 예를 들어 OKF와 검색 증강 생성(RAG)을 비교하는 페이지는 계속 `reasoned`입니다. 인덱스와 키워드 검색을 비교한 좁은 부분 하나만 측정했고 임베딩 기반 검색은 측정하지 않았으므로, 그 페이지는 측정한 부분을 보고하고 측정하지 않은 부분을 밝힙니다. [OKF와 RAG](../compare/okf-and-rag.md)를 참고하세요.

**라벨이 아니라 근거를 바꿉니다**. 보고할 새 근거가 생겼을 때만 수준을 올리며, 그때는 그 근거를 보고하도록 페이지를 다시 씁니다.

## 관련 페이지

페이지를 갱신하고 번역하는 방법은 [이 가이드를 관리하는 방법](how-this-guide-is-maintained.md)에 있습니다. 라벨을 본문에서 어떻게 표현할지는 [어조](tone-of-voice.md)에서 정합니다.
