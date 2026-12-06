---
type: Practice
title: 마이그레이션할 때 파일 이름과 위치를 유지합니다
description: 개념의 ID는 경로이고, 다른 파일들은 이미 경로로 페이지를 가리키고 있습니다. 파일을 옮기거나 이름을 바꾸지 말고, frontmatter와 인덱스 줄을 추가하는 방식으로 마이그레이션하십시오.
tags: [adoption, migration, paths]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/keep-paths-stable.md
x-okfbp-source-sha256: "50afd55f06e10c65b4dd9b5c7cf2b248602d9f3a267fb3357149fc3f9aa82491"
---

# 마이그레이션할 때 파일 이름과 위치를 유지합니다

페이지는 frontmatter와 인덱스 한 줄을 추가하는 것으로 마이그레이션하십시오. 같은 단계에서 옮기거나 이름을 바꾸지 마십시오. 경로는 다른 파일들이 이미 페이지를 찾는 데 쓰는 것이고, OKF에서 개념의 ID는 번들 안의 경로입니다([OKF v0.3 §2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)).

## 있었던 일

페이지 약 360개를 마이그레이션하기 전에 무엇이 그 페이지들을 가리키는지 살펴보았습니다. 에이전트 지침 파일, 규칙 파일, 스크립트가 문서 페이지를 경로로 참조하고 있었습니다. 의사 결정 기록은 번호로 이름이 붙어 있었고, 그 번호를 가리키는 참조가 약 190개였습니다.

마이그레이션은 정리하고 싶어지는 시점입니다. 페이지를 더 깔끔한 계층으로 묶고, 번호 접두사를 없애고, 이름을 일관되게 만들고 싶어집니다. 우리는 옮길 때마다 그런 참조 일부가 깨질 것이고, 놓친 참조는 누군가 그것을 따라가 볼 때에야 드러날 것으로 예상했습니다.

## 우리가 한 일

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

본문은 바뀌지 않았습니다. 기존의 모든 링크, 스크립트 경로, 인용된 번호가 계속 동작했습니다.

## 든 비용과, 하지 말아야 할 때

- **옛 이름이 남습니다.** OKF 이전의 이름은 접두사와 불일치를 그대로 가집니다. 디렉터리 계층도 오늘 설계했을 것이 아니라 원래 있던 것으로 남습니다.
- **나중에 옮기면 페이지당 비용이 더 큽니다.** 나중에 개념을 옮기면, 명세는 옛 경로에 `status: deprecated`와 새 경로를 가리키는 `superseded_by`를 가진 짧은 개념을 남기라고 요구합니다(OKF v0.3 §5.4). 옮긴 페이지마다 스텁 하나를 무기한 유지해야 합니다.

마이그레이션 중에 구조를 바꾸는 것은, 들어오는 참조가 적고 그것을 모두 찾을 수 있을 때, 또는 다른 이유로 어차피 구조를 바꾸어야 할 때로 한정하십시오. 그럴 때도 frontmatter와는 별도의 변경으로 하여, 검토자가 어느 커밋이 파일을 옮기고 어느 커밋이 메타데이터를 추가하는지 볼 수 있게 하고, 옛 경로에는 deprecated 스텁을 남기십시오. 도구가 따라갈 수 있게 `superseded_by`를 쓰는 방법은 [superseded_by에는 번들 경로가 필요합니다](../links/superseded-by-needs-bundle-paths.md)에 있습니다.

## 근거

`anticipated`입니다. 파일을 옮겨서 깨진 것을 세어 본 것이 아니라, 깨지는 것을 피했습니다. 번호가 붙은 의사 결정 기록에 대한 참조가 약 190개라는 수는 검색에서 나왔습니다. 개념의 ID가 경로라는 규칙은 명세에 있고(OKF v0.3 §2), 옮긴 개념에 대한 deprecated 스텁 규칙도 마찬가지입니다(OKF v0.3 §5.4).
