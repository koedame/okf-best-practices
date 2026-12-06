---
type: Practice
title: 구조를 바꾸는 변경에서 로그 줄을 함께 쓰세요
description: log.md에는 구조 변경 하나당 산문 한 줄을 날짜 제목 아래에 최신순으로 적고, 그 줄은 해당 변경 안에서 함께 씁니다. 이 줄은 변경 체크리스트의 마지막 항목으로 두었고, frontmatter가 있거나 제목 순서가 어긋나면 검사가 거부합니다.
tags: [log, checks]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/write-the-log-in-the-same-change.md
x-okfbp-source-sha256: "1f82d3108e50a9e593f45da8187a88798f5a581561e805bcfaf8314b7b74c398"
---

# 구조를 바꾸는 변경에서 로그 줄을 함께 쓰세요

`log.md`는 버전 관리 이력을 읽지 않고도 번들에서 무엇이 언제 바뀌었는지 독자에게 알려 줍니다. 구조 변경 하나당 한 줄을, 그 구조를 바꾸는 변경 안에서 함께 씁니다. 직접 정해서 따르는 규칙이며, 효과는 측정하지 않았습니다.

## 명세의 내용

`log.md`는 `index.md`와 마찬가지로 예약된 이름입니다. 생산자는 이 이름을 개념에 써서는 안 되고(MUST NOT), 소비자는 이 파일을 개념으로 취급해서는 안 됩니다(MUST NOT)(OKF v0.3 §3.1). 번들의 어느 수준에든 둘 수 있습니다. 반드시 `## YYYY-MM-DD` 형식의 날짜 제목을 쓰고 가장 최근 날짜를 맨 위에 두어야 합니다(MUST). 항목은 산문이며, 각 항목을 `**Update**` 같은 굵은 단어로 시작하는 것은 관례입니다. `log.md`에는 frontmatter가 없습니다(OKF v0.3 §9).

## 대응

시스템 구성을 설명하는 설계 페이지 번들에 로그를 둡니다. 항목은 모두 `**Update**`, `**Fix**`, `**Remove**` 중 하나로 시작하는 한 줄이며, 무엇이 바뀌었고 어떤 페이지에 영향을 주었는지 적습니다. 로그는 약 270개 항목까지 늘었습니다.

```markdown
## YYYY-MM-DD

* **Update** Moved session storage from the database to the cache; the session page now lists the cache as a dependency.
* **Fix** The backup page gave the wrong retention period; it is 14 days, not 30.

## YYYY-MM-DD

* **Remove** Deleted the legacy export job. Its page stays at the old path with status deprecated and points to its replacement.
```

마지막 항목은 [명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)의 또 다른 규칙을 따릅니다. 개념을 지우거나 옮길 때는 옛 경로에 짧은 deprecated 개념을 남깁니다(OKF v0.3 §5.4). 그 스텁을 남긴 이유는 로그 줄에 적습니다.

로그 줄은 구조 변경 체크리스트의 마지막 항목입니다. 페이지를 고치고, 핑거프린트를 갱신하고, 로그에 한 줄을 추가합니다. 로그 줄 자체는 검사하지 않고, 핑거프린트 갱신과 한 묶음으로 다룹니다. 핑거프린트가 페이지가 설명하는 파일과 어긋나면 테스트가 실패하므로 갱신을 건너뛸 수 없습니다. 이렇게 강제되는 단계를 거치다 보면, 작성자는 강제되지 않는 로그 줄도 떠올립니다.

직접 만든 검사 도구가 형식을 강제합니다.

```text
design/log.md: log.md cannot have frontmatter (OKF v0.3 §9)
design/log.md: headings must be YYYY-MM-DD dates, newest first (OKF v0.3 §9)
```

이 검사는 제목만 봅니다. 첫 제목 위에 쓴 항목은 날짜가 전혀 없는데도 걸러 내지 못합니다. 실제로 그런 줄이 17줄 있었습니다. [로그 다섯 줄 중 한 줄은 바뀐 것이 없다는 기록이었습니다](log-noise.md)를 참고하세요.

## 같은 변경 안에서 쓰는 이유

이유는 단순합니다. 그 순간 무엇이 왜 바뀌었는지 아는 사람은 변경하는 사람뿐입니다. 나중에 쓰는 줄은 기억이나 diff를 보고 쓰게 되는데, diff는 무엇이 바뀌었는지는 알려 주어도 이유는 알려 주지 않습니다. 같은 변경 안에서 쓰면 변경이 반영된 날짜 아래에 줄이 들어가므로 제목의 날짜도 정확하게 유지됩니다.

## 비용과 적용하지 말아야 할 경우

구조 변경마다 한 줄씩 써야 합니다. 기계적인 변경이 많으면 비용이 커집니다. 실제 로그에서는 다섯 줄 중 약 한 줄이 내용 변화 없는 핑거프린트 갱신이었습니다. [로그 다섯 줄 중 한 줄은 바뀐 것이 없다는 기록이었습니다](log-noise.md)를 참고하세요.

번들의 모든 독자가 버전 관리 이력을 갖고 있고 실제로 읽는다면, 로그는 필요 없을 수 있습니다. 명세는 번들을 tar나 zip 아카이브로, 또는 더 큰 리포지토리의 하위 디렉터리로 옮기는 것을 허용합니다(OKF v0.3 §3). 그런 형태에서는 이력이 함께 따라가지 않을 수 있고, 독자에게 남는 것은 로그뿐입니다.

## 근거

근거 수준은 `reasoned`(추론)입니다. 규칙을 정하고, 형식 검사를 만들고, 그 규칙에 따라 약 270개 항목을 썼습니다. 독자가 로그를 얼마나 자주 사용하는지, 또 같은 변경 안에서 쓴 항목이 나중에 쓴 항목보다 더 정확한지는 측정하지 않았습니다.
