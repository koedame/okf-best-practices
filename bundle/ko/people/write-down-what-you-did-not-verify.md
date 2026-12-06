---
type: Practice
title: 모든 의사 결정 기록에 검증하지 않은 것을 적는 절을 두세요
description: "결정은 가정 위에 서 있는데, 독자는 어느 가정을 확인했는지 알 수 없습니다. 가정마다 어떻게 확인했고 결과가 어땠는지, 또는 확인하지 않고 진행한 이유와 어떤 일이 있으면 다시 볼지를 적게 하고, 둘 다 없는 항목은 검사 도구가 거부하게 하세요."
tags: [decisions, review, people, checks]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/write-down-what-you-did-not-verify.md
x-okfbp-source-sha256: "19c536b31af2e3750098e3a78264267f866782a4b01f5102755f8bedb2504822"
---

# 모든 의사 결정 기록에 검증하지 않은 것을 적는 절을 두세요

모든 의사 결정 기록은 가정 위에 서 있습니다. 서비스의 약관이 그 사용을 허용한다, 비용이 한도 아래로 유지된다, 라이브러리가 문서대로 동작한다 같은 것입니다. 독자는 이 중 어느 것을 작성자가 확인했고 어느 것을 바랐을 뿐인지 알 수 없습니다. 우리는 의사 결정 기록 템플릿에 가정마다 두 가지 답 중 하나를 적는 절을 추가했고, 어느 쪽도 없는 항목은 거부하는 검사 도구를 만들었습니다.

이것은 우리가 정했고 검사로 강제하는 방법입니다. 이것이 결정을 바꾸는지는 측정하지 않았습니다.

## 이것이 다루는 문제

의사 결정 기록은 보통 무엇을 왜 결정했는지는 적지만, 작성자가 무엇을 몰랐는지는 거의 적지 않습니다. 몇 달 뒤 그 결정이 틀려 보일 때, 위험이 고려된 뒤 받아들여졌는지 아예 보지 못했는지 아무도 알 수 없습니다. 에이전트가 기록을 초안으로 쓰면 이 틈은 더 벌어집니다. 유창한 글은 확인된 것이 있든 없든 자신 있게 읽힙니다.

## 우리가 한 일

### 허용되는 형태가 둘인 절

템플릿에는 "What we did not verify"라는 제목의 절이 있습니다. 각 항목은 결정이 의존하는 걱정거리 하나이며, 두 형태 중 하나로 적습니다.

- **확인함:** 어떻게 확인했고 결과가 어땠는지.
- **확인하지 않음:** 확인하지 않고 진행한 이유와, 어떤 일이 생기면 확인할지.

```markdown
## What we did not verify

- Concern: the export service allows one request per second without a paid plan.
  - How we checked: read the service's published rate-limit page.
  - Result: one request per second on the free plan; our nightly job sends one request every five seconds.
- Concern: the nightly export finishes before the morning report runs.
  - Why we went ahead: the export took under ten minutes on today's data, and the report starts six hours later.
  - What would make us check: the export's run time passes one hour, or the report starts failing on missing data.
```

### 쓰기 전에 값싼 것은 확인하기

가정을 몇 분 안에 확인할 수 있다면 작성자는 기록을 쓰기 전에 확인합니다. 약관을 읽고, 계산을 해 보고, 짧은 시험을 돌립니다. "확인하지 않음" 형태는 확인하는 데 비용이 드는 가정을 위한 것이며, 아무도 시도하지 않은 가정을 위한 것이 아닙니다.

확인한 결과가 바랐던 것보다 나쁘게 나오면, 작성자는 한도를 올릴지, 범위를 줄일지, 계획을 접을지를 혼자 결정하지 않습니다. 결과를 적고 그 결정의 소유자에게 묻습니다.

### 검사 도구가 불완전한 항목을 거부합니다

우리가 만든 검사 도구는 이 절을 읽고, 항목이 다음 중 하나이면 빌드를 실패시킵니다.

- 두 형태 어느 쪽도 아닌 경우
- 한 형태의 절반만 있는 경우(결과 없는 방법, 트리거 없는 이유)
- 템플릿의 자리 표시자 텍스트가 그대로 남아 있는 경우

```text
decisions/0042-nightly-export.md: "What we did not verify", item 2:
  has "Why we went ahead" but no "What would make us check".
```

### 이전 기록은 건드리지 않습니다

이 절이 생기기 전에 쓰인 의사 결정 기록은 대상에서 제외되며, 템플릿 자체도 그렇습니다. 이전 기록으로 돌아가 이 절을 추가하지는 않았습니다. 사후에 쓰면 결정할 때 알았던 것이 아니라 지금 우리가 믿는 것을 기록하게 됩니다. [새 규칙을 소급 적용하지 마세요](../checks/dont-apply-new-rules-retroactively.md)를 참고하세요.

## 비용과 하지 말아야 할 때

- **쓰는 시간.** 항목마다 두세 줄이며, 항목을 떠올리는 일이 실제 작업입니다.
- **채워 넣으려는 압박.** 필수 절은 사소한 걱정거리로 채워질 수 있습니다. 검사 도구는 형태를 볼 뿐 중요도를 보지 못하므로, 검토자가 여전히 읽어야 합니다.
- **기록이 참이 되는 것은 아닙니다.** "어떻게 확인했나"는 작성자의 설명입니다. 주장을 눈에 보이게 하고 반박하기 쉽게 만들 뿐, 증명하지는 않습니다.

이름 규칙처럼 위험한 것을 결정하지 않는 기록에는 생략하세요. 결정이 가격, 한도, 라이선스, 서비스의 동작처럼 외부의 사실에 의존하는 곳이라면 어디서든 쓰세요.

## 관련 방법

나중의 결정이 이 결정을 대체할 때는 이 기록을 남기고 표시해서, 당시 유효했던 가정을 계속 읽을 수 있게 하세요. [결정이 대체되면 이전 기록을 남기고 표시하세요](supersede-dont-delete.md)를 참고하세요. 의사 결정 기록도 다른 것과 다름없는 개념이며, 그 `type`의 값은 명세가 정해 두지 않습니다 (OKF v0.3 §4.1). 이 절은 본문의 관례이고, 명세에는 이를 위한 필드가 없습니다.

## 어떻게 알았나

추론했습니다. 템플릿의 절과 검사 도구는 새 의사 결정 기록에 쓰이고 있습니다. 이 절의 항목이 나중에 중요했던 것으로 드러난 횟수는 세지 않았습니다.
