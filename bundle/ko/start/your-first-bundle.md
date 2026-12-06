---
type: Playbook
title: 첫 번들은 디렉터리 하나, 루트 인덱스, 첫날부터 지킬 다섯 가지 규칙으로 시작합니다
description: 이미 관리하고 있는 디렉터리 하나로 시작합니다. okf_version이 있는 루트 index.md를 추가하고, 각 페이지를 읽은 뒤 type, title, description을 달고, 모든 페이지를 인덱스에 올리고, 첫날 다섯 가지 규칙을 채택합니다. 늦게 추가한 규칙 하나 때문에 페이지 17개와 코드를 다시 써야 했습니다.
tags: [getting-started, bundle, index]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/your-first-bundle.md
x-okfbp-source-sha256: "4ac560c619731453d1b6f51451b6391593231d638be297ac1018fe340b995fa0"
---

# 첫 번들은 디렉터리 하나, 루트 인덱스, 첫날부터 지킬 다섯 가지 규칙으로 시작합니다

이미 관리하고 있는 디렉터리 하나를 [번들](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)로 바꿉니다. 루트 `index.md` 하나, 모든 페이지의 frontmatter 키 세 개, 페이지마다 인덱스 한 줄이 필요합니다. 다섯 가지 규칙도 같은 때에 채택합니다. 우리는 대부분을 처음부터 갖추고 시작했고, 늦게 추가한 규칙 하나 때문에 다시 써야 했습니다.

이 페이지의 evidence level은 `experienced`입니다. 단계와 규칙은 페이지 약 360개와 참조 카드 약 1,000장을 OKF v0.3으로 마이그레이션한 경험에서 나왔습니다. 첫 번들을 처음부터 만드는 데 걸리는 시간은 재지 않았으므로, 이 페이지는 소요 시간을 제시하지 않습니다.

![첫 번들은 루트 인덱스가 있는 디렉터리 하나이고, 페이지마다 키 세 개와 인덱스 한 줄이 있으며, 유효성 검사 도구와 직접 만든 검사 도구로 확인합니다.](first-bundle-steps.svg)

## 1단계: 디렉터리 하나를 고르고 경로를 유지합니다

디렉터리 하나가 번들 하나가 됩니다. 방법을 설명하는 페이지나 설계 기록의 폴더처럼 사람들이 이미 쓰고 있는 것을 고르십시오. 파일을 옮기거나 이름을 바꾸지 마십시오. 다른 페이지, 스크립트, 링크가 그 경로를 가리킵니다. frontmatter와 인덱스 줄을 추가하고 파일 배치는 그대로 둡니다. [디렉터리 하나씩 마이그레이션하기](../adopt/migrate-one-directory-at-a-time.md)와 [경로를 안정적으로 유지하기](../adopt/keep-paths-stable.md)를 참고하십시오.

아직 변환하지 않은 페이지는 그 자리에 두어도 됩니다. `type`이 없는 `.md` 파일은 개념이 아니며 소비자가 건너뜁니다(OKF v0.3 §3.2). [섞인 번들도 유효합니다](../adopt/mixed-bundles-are-valid.md)를 참고하십시오.

## 2단계: 루트 인덱스를 씁니다

번들 루트의 `index.md`는 frontmatter가 있는 유일한 인덱스입니다. 키는 선택 사항이지만, 명세는 생산자가 `okf_version`을 선언하는 것이 좋다고 말합니다(OKF v0.3 §8.1). YAML이 문자열로 읽도록 버전에 따옴표를 붙이십시오(OKF v0.3 §4).

```markdown
---
okf_version: "0.3"
title: Acme support handbook
description: How the Acme support team onboards staff, handles tickets and uses the billing API.
license: CC-BY-4.0
---

# Acme support handbook

## Onboarding

* [First week for new support staff](onboarding/first-week.md) - The accounts, shadowing sessions and reading a new support engineer completes in the first five working days.

## Reference

* [Billing API](reference/billing-api.md) - Endpoints, rate limits and error codes support staff use to look up a customer's invoices.
```

루트의 `description`은 번들을 고르는 데 쓰입니다. "An agent that has access to many bundles can read this sentence to select a bundle."(번들 여러 개에 접근할 수 있는 에이전트는 이 문장을 읽고 번들을 고를 수 있습니다.) (OKF v0.3 §8.1)

## 3단계: 각 페이지를 읽은 뒤 키 세 개를 추가합니다

```markdown
---
type: Playbook
title: First week for new support staff
description: The accounts, shadowing sessions and reading a new support engineer completes in the first five working days.
---
```

`description`은 파일 이름이 아니라 페이지를 읽은 뒤에 쓰십시오. 읽지 않고 쓴 설명은 인덱스를 읽는 모든 사람을 오도합니다. [설명은 페이지를 읽고 쓰기](../frontmatter/write-descriptions-by-reading.md)를 참고하십시오. 도구가 읽는 frontmatter가 이미 있는 페이지라면, 맨 위에 키 세 개를 추가하고 기존 키는 그대로 두십시오. [기존 키를 깨뜨리지 않고 키 추가하기](../frontmatter/add-keys-without-breaking-existing-ones.md)를 참고하십시오.

## 4단계: 모든 페이지에 인덱스 줄을 답니다

항목은 `* [Title](url) - description` 형식이며, 개념의 `description`을 넣는 것이 좋습니다(OKF v0.3 §8). 하위 수준의 `index.md`에는 frontmatter가 없습니다(OKF v0.3 §8). 큰 그룹은 루트 인덱스가 한없이 커지게 두지 말고 자신의 하위 인덱스로 나누십시오. [인덱스는 커집니다](../index-and-log/indexes-grow.md)를 참고하십시오.

## 5단계: 로그를 시작합니다

`log.md`는 날짜 제목을 최신 순으로 쓰고 frontmatter가 없습니다(OKF v0.3 §9). 번들의 구조를 바꾸는 변경에 같은 변경 안에서 한 줄을 쓰십시오. [로그는 같은 변경에 쓰기](../index-and-log/write-the-log-in-the-same-change.md)를 참고하십시오.

```markdown
## YYYY-MM-DD

- **Update** Converted the onboarding pages to OKF concepts.
```

## 6단계: 검사합니다

명세 리포지토리에 공개된 유효성 검사 도구를 돌리고, 이어서 직접 정한 규칙을 검사합니다. 유효성 검사 도구는 적합성을 확인하며 여러분의 규칙은 모릅니다. [공식 유효성 검사 도구는 최저선입니다](../checks/the-official-validator-is-a-floor.md)를 참고하십시오.

## 첫날 채택할 다섯 가지 규칙

1. **`type`, `title`, `description`을 필수로 합니다.** 명세가 요구하는 것은 `type`뿐입니다(OKF v0.3 §4.1). 나머지 둘이 없으면 인덱스에 보여 줄 것이 없습니다. [세 키를 필수로 하기](../frontmatter/require-three-keys.md)를 참고하십시오.
2. **타입 어휘를 작은 표로 정합니다.** 타입은 중앙에 등록되지 않으므로(OKF v0.3 §4.1) 여러분이 정합니다. 표와 검사 도구는 같은 변경에서 바꾸십시오. 템플릿에서 복사한 페이지는 템플릿의 타입을 그대로 가질 수 있으므로 그것도 검사하십시오. [타입 어휘를 정하기](../frontmatter/fix-the-type-vocabulary.md)와 [템플릿의 type이 그대로 남은 경우](../frontmatter/template-type-left-behind.md)를 참고하십시오.
3. **모든 개념에 인덱스로 닿을 수 있게 하고, 검사가 빠진 줄을 출력하게 합니다.** [모든 개념에 인덱스로 닿을 수 있게 하기](../index-and-log/every-concept-reachable-from-an-index.md)를 참고하십시오.
4. **확장 접두사를 지금 정합니다.** 명세는 `x-<producer>-<name>`을 요청합니다(OKF v0.3 §4.1). 우리는 나중에 접두사를 바꾸었고, 페이지 17개와 그것을 읽는 코드를 다시 써야 했습니다. [접두사를 일찍 정하기](../extensions/choose-your-prefix-early.md)를 참고하십시오.
5. **규칙은 문장이 아니라 검사로 강제합니다.** 테스트에서, 그리고 변경을 병합하기 전에 돌리십시오. 문장으로 쓴 규칙은 매번 읽히지 않습니다. [문장이 아니라 검사로 강제하기](../checks/enforce-with-checks-not-prose.md)를 참고하십시오.

검사 도구가 읽는 규칙 파일은 이 정도로 작아도 됩니다.

```yaml
# okf-rules.yaml, read by your own checker
required_keys: [type, title, description]
types: [Overview, Playbook, Reference, Policy, Decision]
extension_prefix: x-acme-
```

그리고 쓸모 있는 실패 메시지는 쓰는 사람에게 추가할 줄을 정확히 알려 줍니다.

```text
onboarding/escalation.md: not reachable from any index
  add this line to onboarding/index.md:
  * [Escalating a ticket](escalation.md) - When and how support staff hand a ticket to the on-call engineer.
```

## 드는 비용과, 여기서 멈출 때

페이지를 추가할 때마다 인덱스 한 줄이 들고, 검사 도구는 직접 유지해야 하는 코드입니다. 디렉터리에 페이지가 열두 개쯤이고 검색이 이미 그 페이지들을 찾아 준다면, 더 나아가기 전에 [OKF를 쓰지 않아도 되는 경우](when-not-to-use-okf.md)를 읽으십시오.

## 근거

이 페이지의 evidence level은 `experienced`입니다. 규칙 1, 3, 5는 OKF를 도입하기로 한 결정의 일부였고 마이그레이션 내내 돌았습니다. 인덱스 검사가 추가할 줄을 출력하는 이유는, 페이지를 쓰는 에이전트가 인덱스 항목을 빠뜨리고 경로를 잘못 썼기 때문입니다. 규칙 4는 우리가 대가를 치른 규칙입니다. 확장 접두사를 이미 쓰고 있는 중에 바꾸었고, 그 변경이 페이지 17개와 그것을 읽는 코드에 닿았습니다. 첫 번들에 걸리는 시간은 재지 않았습니다.
