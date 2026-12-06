---
type: Practice
title: 변하는 명세를 위한 에이전트 스킬은 버전마다 텍스트를 따로 둡니다
description: 1.0 이전에는 OKF가 마이너 버전 사이에 호환성이 손상될 수 있으므로, 에이전트는 서로 다른 버전으로 쓰인 번들을 만날 수 있습니다. 에이전트 스킬은 버전마다 명세 텍스트를 각자의 참조 파일에 두고, 진입 파일에는 버전 감지, 마이그레이션 절차, 작성자에게 하는 금지 사항만 두어야 합니다.
tags: [agents, skills, versions]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/a-skill-for-a-moving-spec.md
x-okfbp-source-sha256: "2a7c74de460d9d216a23737065b9e66c9a9536cc4482e1b1e408c030f70918e4"
---

# 변하는 명세를 위한 에이전트 스킬은 버전마다 텍스트를 따로 둡니다

OKF 지침을 에이전트 스킬(에이전트가 필요할 때 불러오는 지침 묶음)로 만든다면, 모든 버전의 규칙을 하나의 텍스트로 합치지 마십시오. 버전마다 명세를 자기 파일에 두고, 에이전트 앞의 번들에 어느 것이 적용되는지는 진입 파일이 정하게 하십시오.

## 버전이 중요한 이유

명세는 아직 1.0이 아닙니다. 1.0 이전에는 마이너 버전에 호환성이 손상되는 변경이 있을 수 있고, 그런 변경은 모두 변경 절에 나열해야 합니다(OKF v0.3 §12). v0.1에서 v0.3 사이에 네 번 있었습니다([두 번의 업그레이드에 네 번의 호환성 손상 변경](../versions/four-breaking-changes-in-two-upgrades.md) 참고).

번들은 번들 루트 `index.md`의 `okf_version`으로 자신의 버전을 선언할 수 있고(OKF v0.3 §8.1, §12), 소비자는 알 수 없는 버전의 번들을 거부하지 말고 최선을 다해 읽어야 합니다(OKF v0.3 §12). 그래서 에이전트는 같은 주에 v0.2 번들과 v0.3 번들을 모두 만날 수 있습니다. 같은 경로 필드가 두 버전에서 다른 뜻을 갖습니다. v0.3에서는 `/`로 시작하지 않는 경로가 파일 자신의 디렉터리에서 해석됩니다(OKF v0.3 §13.1). 두 버전의 규칙을 섞어 쓰는 에이전트는 둘 중 하나를 잘못 읽을 것입니다.

## 살펴본 것

공개된 OKF용 에이전트 스킬 하나를 분석했습니다. 진입 파일은 약 35KB였습니다. v0.1, v0.2, v0.3의 명세 텍스트, 변환 가이드, 번들을 검사하는 셸 스크립트가 들어 있었습니다. 이 중 따라 할 만한 선택이 두 가지 있었습니다.

1. **버전마다 명세 텍스트가 자기 참조 파일에 있습니다.** 지침과 분리되어 있습니다.
2. **작성자에게 하는 금지 사항이 절차와 분리된 번호 목록입니다.** 데이터를 지어내지 말 것, 사람의 확인을 가짜로 만들지 말 것, 알아보지 못하는 키를 지우지 말 것.

두 번째는 우리 추적성 도구가 이미 따르던 규칙과 같습니다. 이 스킬은 채택하지 않았습니다. 우리 검사 도구와 나머지 도구가 이미 이 스킬이 하는 일을 다루고 있었기 때문입니다.

## 구성

```text
okf-skill/
  SKILL.md                    entry file: when to use, version detection,
                              migration steps, prohibitions
  references/
    spec-v0.1.md
    spec-v0.2.md
    spec-v0.3.md
    migrate-v0.1-to-v0.2.md
    migrate-v0.2-to-v0.3.md
  checks/
    check-bundle.sh
```

진입 파일의 스케치입니다.

```markdown
## Which version

1. Read `okf_version` from the bundle-root `index.md`.
2. Load only `references/spec-v<version>.md`. Do not apply rules from other versions.
3. If `okf_version` is missing, treat the bundle as possibly older: a bare path
   that does not resolve from the file's directory may be tried from the bundle root.

## Upgrading a bundle

Follow `references/migrate-<from>-to-<to>.md`, then run the checker.

## Never

1. Write a fact the sources do not support.
2. Record a `human:` actor for a review that did not happen.
3. Remove or rewrite a key you do not recognize.
```

3단계의 대체 규칙은 명세 자신의 것입니다. 경로 필드 값이 `/`로 시작하지 않고 해석되지 않으면, 0.2 이하를 선언했거나 버전을 선언하지 않은 번들에 한해 번들 루트에서 시도해도 됩니다(OKF v0.3 §6.2). 금지 사항도 명세에서 나옵니다. 기존 파일을 바꾸는 생산자는 알 수 없는 키를 유지해야 하고(OKF v0.3 §4.1), 사람이 쓰거나 검증한 콘텐츠에는 `human:` 스킴을 씁니다(OKF v0.3 §7).

## 비용, 그리고 하지 말아야 할 때

모든 버전의 텍스트를 두면 스킬이 커집니다. 진입 파일은 참조 파일 하나만 불러오므로, 에이전트의 컨텍스트에는 한 번에 한 버전만 들어 있습니다. 새 버전이 나올 때마다 명세 파일과 마이그레이션 노트가 하나씩 늘고, 진입 파일은 버전 목록만 바뀝니다.

명세가 1.0에 이르면 마이너 버전은 하위 호환되는 추가만 담습니다(OKF v0.3 §12). 그때부터는 최신 1.x 텍스트가 이전 1.x 버전으로 쓰인 번들도 다룬다고 읽을 것이므로, 그런 번들에는 참조 파일 하나로 충분합니다. 에이전트가 다루는 모든 번들이 같은 버전을 선언하고 여러분이 그 전부를 관리한다면, 오늘은 파일 하나로 충분합니다.

## 어떻게 알았나

`reasoned`입니다. 공개된 스킬 하나와 명세의 버전 정책을 읽어서 나온 결론입니다. 이 스킬을 만들어 보지 않았고, 이를 쓰는 에이전트가 버전 실수를 덜 하는지 측정하지도 않았습니다.
