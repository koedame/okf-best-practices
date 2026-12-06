---
type: Pitfall
title: 핑거프린트 방식 두 개가 같은 일을 하게 되었습니다
description: 설계 페이지에는 설명하는 설정 파일의 해시가 들어 있었고, 뒤이어 도입한 추적성 도구도 같은 목적으로 자체 코드 핑거프린트를 관리했습니다. 며칠 만에 "이 페이지는 오래되었다"고 알리는 방법이 두 가지가 되었으므로, 페이지를 도구로 옮기고 한 가지만 남겼습니다.
tags: [staleness, fingerprints, extensions]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /staleness/one-fingerprint-mechanism.md
x-okfbp-source-sha256: "2271e0a4cd7d90c3ef4e9bdb3a936f2a3b4ae85ba3d6c295b0de7323522550b2"
---

# 핑거프린트 방식 두 개가 같은 일을 하게 되었습니다

"이 문서는 설명 대상의 변경을 따라가지 못했는가?"라는 질문에 답하는 방식이 리포지토리에 두 개 있으면, 두 방식을 모두 유지하고, 스탬프도 두 번 찍고, 설명도 두 번 해야 합니다. 두 번째 방식이 퍼지기 전에 하나를 고르세요.

## 있었던 일

서비스 설정을 설명하는 작은 설계 페이지 번들이 있었고, 페이지는 약 16개였습니다. 페이지마다 확장 키에 근거가 된 설정 파일의 해시를 담아 두었습니다. 설정 파일이 바뀌어 해시가 더는 맞지 않으면 테스트 스위트가 실패했고, 누군가 페이지를 다시 읽고 새 해시를 기록할 때까지 병합이 멈췄습니다.

며칠 뒤 코드 문서화를 위해 추적성 도구를 도입했습니다. 이 도구도 문서마다 frontmatter에 그 문서가 설명하는 코드의 핑거프린트를 기록하고, 코드가 바뀌면 드리프트를 보고합니다. 하는 일이 같습니다. 해시 방식을 넣고 약 3일 뒤, 다음과 같은 상태가 되었다는 것을 알아챘습니다.

- frontmatter의 서로 다른 두 곳에 들어 있는 두 종류의 핑거프린트,
- "다시 읽었고 여전히 맞다"를 기록하는 명령 두 개,
- 같은 종류의 문제인데 문구가 다른 실패 메시지 두 개.

## 대응

설계 페이지 16개를 본문은 그대로 둔 채 추적성 도구의 문서 노드로 옮겼습니다. frontmatter에는 직접 만든 해시 대신 도구의 핑거프린트가 들어갔습니다.

```yaml
# before: our own hash in an extension key
---
type: Design
title: Message queue layout
description: How the queue, its workers and its retry settings are arranged, and which files configure them.
sources:
  - id: queue-config
    resource: ../../deploy/queue.yaml
x-acme-sha256: "e3b0c44298fc1c14"
---
```

```yaml
# after: one fingerprint, owned by the traceability tool
---
type: Design
title: Message queue layout
description: How the queue, its workers and its retry settings are arranged, and which files configure them.
x-acme-id: queue-layout
x-acme-fingerprint: "sha256:5d1c09a7e2b4f318"
---
```

사람과 에이전트가 이미 쓰던 진입점은 그대로 두었습니다. 설정 파일이 바뀌었는데 페이지가 따라가지 못하면 검사 명령은 이전처럼 실패하지만, 이제 내부에서는 도구의 핑거프린트를 읽습니다. 다시 읽은 페이지를 기록하는 명령도 그대로입니다. 바뀐 것은 저장 형식뿐이며, 도구의 짧은 해시를 씁니다.

도구를 실행할 수 없거나, 결과를 읽을 수 없거나, 탐지가 꺼져 있으면 검사는 페이지를 최신으로 취급하지 않고 병합을 멈춥니다([검사 도구가 실행되지 못했을 때 답은 "통과"가 아닙니다](../checks/checkers-must-fail-closed.md) 참고).

채택하지 않은 대안도 하나 있습니다. 이 도구에는 아키텍처용 문서 타입이 있지만, 그 타입은 상위 요구사항과 통합 테스트로 가는 링크가 있다고 가정합니다. 설계 페이지에는 둘 다 없었으므로 페이지마다 경고가 여러 개 계속 떠 있었을 것이고, 경고를 없애려면 검사만을 위해 상위 문서를 써야 했을 것입니다.

## 비용과 두 개여도 괜찮은 경우

이 전환에는 페이지 16개의 이동, 검사 내부의 변경, 핑거프린트 형식의 변경이 필요했습니다. 설계 페이지가 도구의 버전에 묶이게 되기도 했습니다. 핑거프린트 계산 방식이 바뀌는 릴리스는 페이지 마이그레이션이 끝날 때까지 받을 수 없습니다([새 도구 버전은 자기 번들에서 통과할 때만 받기](../versions/gate-upgrades-on-your-own-bundle.md) 참고).

두 방식이 서로 다른 질문에 답한다면 두 개여도 괜찮습니다. 매주 경고하는 이력 기반 오래된 페이지 탐지기([오래된 페이지는 frontmatter의 해시가 아니라 이력에서 알아낼 수 있습니다](staleness-from-history.md) 참고)와, 소수의 설계 페이지에서 병합을 막는 핑거프린트는 강도도 다르고 하는 일도 다르므로 둘 다 남겼습니다. 문제는 같은 페이지에 대해 같은 강도로 같은 질문에 답하는 방식이 두 개였다는 점입니다.

frontmatter에 해시나 핑거프린트를 추가하기 전에, 그 페이지들에 대해 "이 페이지는 오래되었는가?"에 이미 답하고 있는 것이 무엇인지 목록으로 정리하세요. 핑거프린트 자체를 만드는 방법은 [정규화한 내용의 핑거프린트 만들기](../extensions/fingerprint-normalized-content.md)에서 다룹니다.

## 근거

근거 수준은 `experienced`(경험)입니다. 약 16개 페이지로 된 한 세트에서 한 번 일어났고, 며칠 안에 알아챘습니다. 둘 다 유지했다면 비용이 얼마였을지는 측정하지 않았습니다.
