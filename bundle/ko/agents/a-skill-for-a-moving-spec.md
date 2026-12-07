---
type: Practice
title: 변하는 명세를 위한 에이전트 스킬은 버전마다 텍스트를 따로 둡니다
description: 1.0 이전의 OKF는 마이너 버전이 바뀔 때 호환성이 손상될 수 있으므로, 에이전트는 서로 다른 버전으로 쓰인 번들을 만날 수 있습니다. 에이전트 스킬은 버전별 명세 텍스트를 각각 별도의 참조 파일에 두고, 진입 파일에는 버전 감지, 마이그레이션 절차, 작성자 금지 사항만 두어야 합니다.
tags: [agents, skills, versions]
x-okfbp-nav-title: "변하는 명세의 스킬"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/a-skill-for-a-moving-spec.md
x-okfbp-source-sha256: "2e8df557b3310843b62c925a8fa08f920bbf425111a448d40f384b4021d5885c"
---

# 변하는 명세를 위한 에이전트 스킬은 버전마다 텍스트를 따로 둡니다

OKF 지침을 에이전트 스킬(에이전트가 필요할 때 불러오는 지침 묶음)로 만든다면, 모든 버전의 규칙을 텍스트 하나로 합치지 마세요. 버전별 명세는 각각 별도의 파일에 두고, 에이전트가 지금 다루는 번들에 어느 버전이 적용되는지는 진입 파일이 정하게 하세요.

## 버전이 중요한 이유

명세는 아직 1.0이 아닙니다. 1.0 이전에는 마이너 버전에도 호환성이 손상되는 변경이 들어갈 수 있고, 그런 변경은 모두 변경 사항 절에 나열해야 합니다(OKF v0.3 §12). v0.1부터 v0.3까지 이런 변경이 네 번 있었습니다([업그레이드 두 번에 호환성이 손상되는 변경 네 건](../versions/four-breaking-changes-in-two-upgrades.md) 참고).

번들은 번들 루트 `index.md`의 `okf_version`으로 자신의 버전을 선언할 수 있고(OKF v0.3 §8.1, §12), 소비자는 알 수 없는 버전의 번들도 거부하지 말고 가능한 범위에서 읽어야 합니다(OKF v0.3 §12). 그래서 에이전트는 같은 주에 v0.2 번들과 v0.3 번들을 모두 만날 수 있습니다. 같은 경로 필드라도 두 버전에서 뜻이 다릅니다. v0.3에서는 `/`로 시작하지 않는 경로를 그 파일이 있는 디렉터리를 기준으로 해석합니다(OKF v0.3 §13.1). 두 버전의 규칙을 섞어 쓰는 에이전트는 둘 중 한쪽 번들을 잘못 읽게 됩니다.

## 살펴본 것

공개된 OKF용 에이전트 스킬 하나를 분석했습니다. 진입 파일은 약 35KB였고, v0.1, v0.2, v0.3의 명세 텍스트, 변환 가이드, 번들을 검사하는 셸 스크립트가 들어 있었습니다. 그중 따라 할 만한 선택이 두 가지 있었습니다.

1. **버전별 명세 텍스트를 지침과 떼어 각각 별도의 참조 파일에 둡니다**.
2. **작성자 금지 사항을 절차와 분리된 번호 목록으로 둡니다**. 데이터를 지어내지 말 것, 사람의 확인을 꾸며 내지 말 것, 모르는 키를 지우지 말 것입니다.

두 번째는 사용 중인 추적성 도구가 이미 따르던 규칙과 같습니다. 다만 이 스킬이 하는 일은 기존 검사 도구와 다른 도구가 이미 맡고 있었으므로, 스킬 자체는 채택하지 않았습니다.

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

진입 파일은 대략 다음과 같습니다.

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

3단계의 대체 규칙은 명세에 정해져 있습니다. 경로 필드 값이 `/`로 시작하지 않고 해석되지도 않으면, 0.2 이하를 선언했거나 버전을 선언하지 않은 번들에 한해 번들 루트 기준으로 다시 시도해도 됩니다(OKF v0.3 §6.2). 금지 사항도 명세에서 나왔습니다. 기존 파일을 바꾸는 생산자는 알 수 없는 키를 유지해야 하고(OKF v0.3 §4.1), 사람이 쓰거나 검증한 콘텐츠에는 `human:` 스킴을 씁니다(OKF v0.3 §7).

## 비용과 적용하지 말아야 할 경우

모든 버전의 텍스트를 두면 스킬이 커집니다. 다만 진입 파일이 참조 파일 하나만 불러오므로, 에이전트의 컨텍스트에는 한 번에 한 버전만 들어갑니다. 새 버전이 나올 때마다 명세 파일과 마이그레이션 노트가 하나씩 늘고, 진입 파일에서는 버전 목록만 바뀝니다.

명세가 1.0에 이르면 마이너 버전에는 하위 호환되는 추가만 들어갑니다(OKF v0.3 §12). 그때부터는 최신 1.x 텍스트가 이전 1.x 버전으로 쓰인 번들에도 적용된다고 해석하므로, 그런 번들에는 참조 파일 하나면 충분합니다. 에이전트가 다루는 번들이 모두 같은 버전을 선언하고 그 번들을 전부 직접 관리한다면, 지금도 파일 하나로 충분합니다.

## 근거

근거 수준은 `reasoned`(추론)입니다. 공개된 스킬 하나와 명세의 버전 정책을 읽고 내린 결론입니다. 이 스킬을 직접 만들어 보지 않았고, 이 스킬을 쓰는 에이전트가 버전 실수를 덜 하는지도 측정하지 않았습니다.

이 스킬이 대비하는 상황이 실제로 얼마나 자주 생기는지는 집계했습니다. 관리하는 번들 34개는 모두 `okf_version: "0.3"`을 선언하며, 다른 버전을 선언한 번들은 없습니다. 별도 리포지토리에 둔 번들 하나는 업그레이드되기 전 약 12일 동안 0.2를 선언했고, 그 기간에는 에이전트가 한 주 안에 두 버전을 모두 만날 수 있었습니다. 따라서 버전이 섞이는 상황은 실제로 있지만 이 환경에서는 드물며, 이 스킬을 써 오는 동안 명세의 버전은 바뀌지 않았습니다. 오래된 번들을 유지하거나 직접 관리하지 않는 번들을 읽는 팀이라면 더 자주 만날 것입니다.
