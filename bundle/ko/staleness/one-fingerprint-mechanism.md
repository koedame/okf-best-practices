---
type: Pitfall
title: 핑거프린트 방식 두 개가 같은 일을 하게 되었습니다
description: 설계 페이지에는 설명하는 설정 파일의 해시가 있었고, 이어서 도입한 추적성 도구도 같은 목적으로 자체 코드 핑거프린트를 유지했습니다. 며칠 만에 "이 페이지는 뒤처졌다"를 말하는 방법이 두 가지가 되어, 페이지를 도구로 옮기고 하나만 남겼습니다.
tags: [staleness, fingerprints, extensions]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /staleness/one-fingerprint-mechanism.md
x-okfbp-source-sha256: "2271e0a4cd7d90c3ef4e9bdb3a936f2a3b4ae85ba3d6c295b0de7323522550b2"
---

# 핑거프린트 방식 두 개가 같은 일을 하게 되었습니다

리포지토리에 "이 문서가 설명 대상보다 뒤처졌는가?"에 답하는 방식이 두 개 있으면, 둘 다 유지하고, 둘 다 스탬프를 찍고, 둘 다 설명하게 됩니다. 두 번째가 퍼지기 전에 하나를 고르십시오.

## 있었던 일

서비스가 어떻게 설정되어 있는지를 설명하는 작은 설계 페이지 번들이 있었고, 페이지는 약 16개였습니다. 각 페이지는 확장 키에, 자신이 근거로 쓴 설정 파일의 해시를 담고 있었습니다. 설정 파일이 바뀌어 해시가 더는 맞지 않으면 테스트 스위트가 실패했고, 누군가 페이지를 다시 읽고 새 해시를 기록할 때까지 병합이 멈췄습니다.

며칠 뒤 코드 문서화를 위해 추적성 도구를 도입했습니다. 이 도구도 각 문서의 frontmatter에, 그 문서가 설명하는 코드의 핑거프린트를 기록하고 코드가 바뀌면 드리프트를 보고합니다. 같은 일입니다. 해시 방식을 넣고 약 3일 뒤, 우리에게는 다음이 있다는 것을 알아챘습니다.

- frontmatter의 두 곳에 있는 두 종류의 핑거프린트,
- "다시 읽었고 여전히 맞다"를 기록하는 명령 두 개,
- 같은 종류의 문제에 대해 문구가 다른 실패 메시지 두 개.

## 한 일

16개 설계 페이지를, 본문은 바꾸지 않은 채 추적성 도구의 문서 노드로 옮겼습니다. frontmatter는 우리가 만든 해시에서 도구의 핑거프린트로 바뀌었습니다.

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

사람과 에이전트가 이미 쓰던 진입점은 그대로 두었습니다. 검사 명령은 설정 파일이 바뀌었는데 페이지가 따라가지 못하면 여전히 실패하지만, 이제 내부에서 도구의 핑거프린트를 읽습니다. 다시 읽은 페이지를 기록하는 명령도 그대로입니다. 저장 형식만 도구의 짧은 해시로 바뀌었습니다.

도구를 실행할 수 없거나, 결과를 읽을 수 없거나, 탐지가 꺼져 있으면 검사는 페이지를 최신으로 취급하지 않습니다. 병합을 멈춥니다([검사 도구가 실행되지 못했을 때 답은 "통과"가 아닙니다](../checks/checkers-must-fail-closed.md) 참고).

대안 하나는 채택하지 않았습니다. 이 도구에는 아키텍처용 문서 타입이 있지만, 그 타입은 상위 요구사항과 통합 테스트로 가는 링크를 기대합니다. 우리 설계 페이지에는 둘 다 없었으므로 페이지마다 경고가 여러 개 영구히 떴을 것이고, 이를 없앨 유일한 방법은 검사를 위해 상위 문서를 쓰는 것이었습니다.

## 비용, 그리고 두 개가 괜찮은 때

옮기는 데 페이지 16개, 검사의 내부 변경, 핑거프린트 형식의 변경이 필요했습니다. 설계 페이지가 도구의 버전에 묶이기도 했습니다. 핑거프린트 계산 방식이 바뀌는 릴리스는 페이지의 마이그레이션이 끝날 때까지 기다려야 합니다([새 도구 버전은 자기 번들에서 통과할 때만 받기](../versions/gate-upgrades-on-your-own-bundle.md) 참고).

두 방식이 서로 다른 질문에 답한다면 둘이어도 괜찮습니다. 매주 경고하는 이력 기반의 오래된 페이지 탐지기([오래된 페이지는 frontmatter의 해시가 아니라 이력에서 알아낼 수 있습니다](staleness-from-history.md) 참고)와, 소수의 설계 페이지에서 병합을 막는 핑거프린트는 서로 다른 강도로 다른 일을 하므로 둘 다 남겼습니다. 문제는 같은 페이지에, 같은 강도로, 같은 질문에 대한 방식이 둘이라는 점이었습니다.

frontmatter에 해시나 핑거프린트를 추가하기 전에, 그 페이지들에 대해 "이 페이지는 뒤처졌는가?"에 이미 답하는 것이 무엇인지 목록으로 정리하십시오. 핑거프린트 자체를 만드는 방법은 [정규화한 내용의 핑거프린트 만들기](../extensions/fingerprint-normalized-content.md)에서 다룹니다.

## 어떻게 알았나

`experienced`입니다. 약 16개 페이지에서 한 번 일어났고 며칠 안에 알아챘습니다. 둘 다 유지했다면 비용이 얼마였을지는 측정하지 않았습니다.
