---
type: Practice
title: 마이그레이션할 때 파일 이름과 위치를 유지합니다
description: 개념의 ID는 경로이고, 다른 파일들은 이미 경로로 페이지를 가리키고 있습니다. 파일을 옮기거나 이름을 바꾸지 말고, frontmatter와 인덱스 줄을 추가하는 방식으로 마이그레이션하세요.
tags: [adoption, migration, paths]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/keep-paths-stable.md
x-okfbp-source-sha256: "50afd55f06e10c65b4dd9b5c7cf2b248602d9f3a267fb3357149fc3f9aa82491"
---

# 마이그레이션할 때 파일 이름과 위치를 유지합니다

페이지를 마이그레이션할 때는 frontmatter를 넣고 인덱스에 한 줄을 추가하세요. 같은 단계에서 옮기거나 이름을 바꾸지 마세요. 다른 파일들은 이미 경로로 페이지를 찾고 있으며, OKF에서 개념의 ID는 번들 안의 경로입니다([OKF v0.3 §2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)).

## 있었던 일

페이지 약 360개를 마이그레이션하기 전에, 그 페이지들을 가리키는 것이 무엇인지 살펴보았습니다. 에이전트 지침 파일, 규칙 파일, 스크립트가 문서 페이지를 경로로 참조하고 있었습니다. 의사 결정 기록은 이름에 번호가 붙어 있었고, 그 번호를 가리키는 참조가 약 190개 있었습니다.

마이그레이션은 이것저것 정리하고 싶어지는 때입니다. 페이지를 더 깔끔한 계층으로 묶고, 번호 접두사를 없애고, 이름을 일관되게 만들고 싶어집니다. 하지만 파일을 옮길 때마다 그런 참조 가운데 일부가 깨지고, 미처 고치지 못한 참조는 누군가 따라가 볼 때에야 드러날 것으로 예상했습니다.

## 대응

모든 파일을 원래 이름 그대로 제자리에 두었습니다. 페이지를 마이그레이션하면서 바뀐 것은 맨 앞 몇 줄과, 번들 인덱스의 한 줄뿐이었습니다.

```diff
+---
+type: Decision
+title: "Decision 0007: Use a queue for outbound mail"
+description: Outbound mail goes through a queue so a slow provider cannot block requests.
+---
+
 # Decision 0007: Use a queue for outbound mail

 ## Status
```

```diff
 * [Decision 0006: Keep sessions server-side](0006-server-side-sessions.md) - ...
+* [Decision 0007: Use a queue for outbound mail](0007-use-a-queue.md) - Outbound mail goes through a queue so a slow provider cannot block requests.
```

본문은 바뀌지 않았습니다. 기존 링크, 스크립트에 적힌 경로, 인용된 번호도 모두 그대로 동작했습니다.

## 비용과 적용하지 말아야 할 경우

- **옛 이름이 남습니다**. OKF 도입 전에 붙인 이름의 접두사와 불일치가 그대로 남습니다. 디렉터리 계층도 지금 새로 설계한다면 택했을 구조가 아니라, 원래 구조 그대로입니다.
- **나중에 옮기면 페이지당 비용이 더 큽니다**. 나중에 개념을 옮기면 옛 경로에 짧은 개념을 남겨야 합니다. 명세는 이 개념에 `status: deprecated`와, 새 경로를 가리키는 `superseded_by`를 두라고 요구합니다(OKF v0.3 §5.4). 옮긴 페이지마다 스텁 하나를 무기한 유지해야 합니다.

마이그레이션 중에 구조를 바꾸는 것은 두 경우로 한정하세요. 페이지를 가리키는 참조가 적고 모두 찾아낼 수 있을 때, 또는 다른 이유로 어차피 구조를 바꿀 때입니다. 그때도 구조 변경은 frontmatter 추가와 별도의 변경으로 하세요. 그래야 검토자가 어느 커밋이 파일을 옮기고 어느 커밋이 메타데이터를 추가하는지 구분할 수 있습니다. 옛 경로에는 deprecated 스텁을 남기세요. 도구가 따라갈 수 있게 `superseded_by`를 쓰는 방법은 [superseded_by에는 번들 경로가 필요합니다](../links/superseded-by-needs-bundle-paths.md)에서 설명합니다.

## 근거

근거 수준은 `anticipated`(예측)입니다. 파일을 옮겨 보고 깨진 곳을 집계한 것이 아니라, 깨지는 상황 자체를 피했습니다. 번호가 붙은 의사 결정 기록을 가리키는 참조가 약 190개라는 수치는 검색으로 얻었습니다. 개념의 ID가 경로라는 규칙은 명세에 있고(OKF v0.3 §2), 옮긴 개념에 대한 deprecated 스텁 규칙도 마찬가지입니다(OKF v0.3 §5.4).
