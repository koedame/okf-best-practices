---
type: Practice
title: 모든 의사 결정 기록에 검증하지 않은 것을 적는 절을 두세요
description: "결정은 가정을 바탕으로 내리지만, 독자는 그중 어느 가정을 확인했는지 알 수 없습니다. 가정마다 어떻게 확인했고 결과가 어땠는지, 또는 확인하지 않고 진행한 이유와 어떤 일이 생기면 다시 확인할지를 적게 하고, 둘 중 어느 것도 없는 항목은 검사 도구가 거부하게 하세요."
tags: [decisions, review, people, checks]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/write-down-what-you-did-not-verify.md
x-okfbp-source-sha256: "19c536b31af2e3750098e3a78264267f866782a4b01f5102755f8bedb2504822"
---

# 모든 의사 결정 기록에 검증하지 않은 것을 적는 절을 두세요

의사 결정 기록에는 반드시 전제로 삼은 가정이 있습니다. 서비스 약관상 그렇게 써도 된다, 비용이 한도를 넘지 않는다, 라이브러리가 문서대로 동작한다 같은 것들입니다. 독자는 작성자가 이 중 무엇을 확인했고 무엇을 그렇게 되기를 바랐을 뿐인지 알 수 없습니다. 그래서 의사 결정 기록 템플릿에, 가정마다 두 가지 답 중 하나를 적는 절을 추가했고, 어느 답도 없는 항목은 거부하는 검사 도구를 만들었습니다.

스스로 정해 검사로 강제하고 있는 방법입니다. 이 방법으로 결정이 달라지는지는 측정하지 않았습니다.

## 해결하려는 문제

의사 결정 기록에는 보통 무엇을 왜 결정했는지는 적지만, 작성자가 무엇을 몰랐는지는 거의 적지 않습니다. 몇 달 뒤 그 결정이 틀려 보일 때, 위험을 알고도 받아들였는지 아예 보지 못했는지 아무도 알 수 없습니다. 에이전트가 기록의 초안을 쓰면 이 틈은 더 벌어집니다. 매끄러운 글은 확인한 것이 있든 없든 자신 있게 읽히기 때문입니다.

## 대응

### 두 가지 형식만 허용하는 절

템플릿에는 "What we did not verify"라는 제목의 절이 있습니다. 항목 하나에 결정이 기대고 있는 우려 사항 하나를 적으며, 다음 두 형식 중 하나를 따릅니다.

- **확인함**: 어떻게 확인했고 결과가 어땠는지.
- **확인하지 않음**: 확인하지 않고 진행한 이유와, 어떤 일이 생기면 확인할지.

```markdown
## What we did not verify

- Concern: the export service allows one request per second without a paid plan.
  - How we checked: read the service's published rate-limit page.
  - Result: one request per second on the free plan; our nightly job sends one request every five seconds.
- Concern: the nightly export finishes before the morning report runs.
  - Why we went ahead: the export took under ten minutes on today's data, and the report starts six hours later.
  - What would make us check: the export's run time passes one hour, or the report starts failing on missing data.
```

### 쉽게 확인할 수 있는 것은 쓰기 전에 확인하기

몇 분 안에 확인할 수 있는 가정이라면, 작성자는 기록을 쓰기 전에 확인합니다. 약관을 읽고, 계산해 보고, 짧게 시험해 봅니다. "확인하지 않음" 형식은 확인하는 데 비용이 많이 드는 가정에 쓰는 것이지, 아무도 확인해 보려 하지 않은 가정에 쓰는 것이 아닙니다.

확인해 보니 결과가 기대보다 나쁘면, 작성자는 한도를 올릴지, 범위를 줄일지, 계획을 접을지 혼자 정하지 않습니다. 결과를 적고 그 결정의 책임자에게 묻습니다.

### 검사 도구가 불완전한 항목을 거부합니다

검사 도구는 이 절을 읽고, 다음에 해당하는 항목이 있으면 빌드를 실패시킵니다.

- 두 형식 어느 쪽에도 맞지 않는 경우
- 한 형식의 절반만 있는 경우(결과 없이 방법만 있거나, 다시 확인할 조건 없이 이유만 있는 경우)
- 템플릿의 자리 표시자 텍스트가 그대로 남아 있는 경우

```text
decisions/0042-nightly-export.md: "What we did not verify", item 2:
  has "Why we went ahead" but no "What would make us check".
```

### 이전 기록은 건드리지 않습니다

이 절이 생기기 전에 쓴 의사 결정 기록은 검사 대상에서 빠지며, 템플릿 자체도 마찬가지입니다. 이전 기록에 이 절을 소급해 추가하지도 않았습니다. 나중에 쓰면 결정할 때 알던 것이 아니라 지금 믿는 것을 기록하게 되기 때문입니다. [새 규칙을 소급 적용하지 마세요](../checks/dont-apply-new-rules-retroactively.md)를 참고하세요.

## 비용과 적용하지 말아야 할 경우

- **쓰는 시간**. 항목마다 두세 줄이지만, 실제로 시간이 드는 것은 항목을 떠올리는 일입니다.
- **빈칸을 채우려는 압박**. 필수 절이다 보니 사소한 우려 사항으로 채워질 수 있습니다. 검사 도구는 형식만 볼 뿐 중요도는 판단하지 못하므로, 검토자가 여전히 읽어야 합니다.
- **기록한다고 참이 되지는 않습니다**. "어떻게 확인했나"는 작성자의 설명일 뿐입니다. 주장을 드러내 반박하기 쉽게 만들 뿐, 증명하지는 않습니다.

이름 규칙처럼 위험이 따르지 않는 결정의 기록에서는 이 절을 생략하세요. 가격, 한도, 라이선스, 서비스 동작처럼 외부의 사실에 기대는 결정이라면 어디서든 이 절을 쓰세요.

## 관련 실천 방법

나중의 결정이 이 결정을 대체하면 이 기록을 지우지 말고 대체되었다고 표시해서, 당시 유효했던 가정을 계속 읽을 수 있게 하세요. [결정이 대체되면 이전 기록을 남기고 표시하세요](supersede-dont-delete.md)를 참고하세요. 의사 결정 기록도 여느 개념과 같은 개념이며, `type`에 어떤 값을 쓸지는 명세가 정해 두지 않았습니다 (OKF v0.3 §4.1). 이 절은 본문에서 따르는 관례일 뿐이고, 명세에는 이를 위한 필드가 없습니다.

## 근거

근거 수준은 `reasoned`(추론)입니다. 템플릿의 절과 검사 도구는 새 의사 결정 기록에 쓰이고 있습니다. 이 절의 항목이 나중에 실제로 중요했던 것으로 드러난 횟수는 집계하지 않았습니다.
