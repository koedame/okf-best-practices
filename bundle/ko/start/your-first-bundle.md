---
type: Playbook
title: 우리 확장 접두사는 하루 반 만에 바꿀 때 파일 22개에 있었고, 그다음 날 도입한 접두사는 일주일 뒤 약 2,100개에 있었습니다
description: 이미 관리하고 있는 디렉터리 하나로 시작합니다. okf_version이 있는 루트 index.md를 추가하고, 각 페이지를 읽은 뒤 type, title, description을 달고, 모든 페이지를 인덱스에 올리고, 첫날부터 다섯 가지 규칙을 적용합니다. 늦게 추가한 규칙인 확장 접두사 때문에 파일 22개에서 이름을 바꾸어야 했고, 일주일 동안 쓴 접두사는 약 2,100개의 파일에 있었습니다.
tags: [getting-started, bundle, index]
x-okfbp-nav-title: "첫 번들"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/your-first-bundle.md
x-okfbp-source-sha256: "34431a3e66c049843e0acb4997d2c112ccfe0cf8e620e655fd59a8525ac5f67d"
---

# 우리 확장 접두사는 하루 반 만에 바꿀 때 파일 22개에 있었고, 그다음 날 도입한 접두사는 일주일 뒤 약 2,100개에 있었습니다

이미 관리하고 있는 디렉터리 하나를 [번들](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)로 바꿉니다. 필요한 것은 루트 `index.md` 하나, 모든 페이지의 frontmatter 키 세 개, 페이지마다 인덱스 한 줄이고, 다섯 가지 규칙도 이때 함께 정합니다. 규칙은 대부분 처음부터 갖추고 시작했지만, 늦게 추가한 확장 접두사 규칙 때문에 이름을 바꾸어야 했습니다.

제목의 주장은 `measured`(측정)입니다. 버전 관리 이력에서 정해 둔 날마다 각 접두사가 들어 있는 파일을 세었습니다. 단계와 다섯 가지 규칙은 `experienced`(경험)이며, 페이지 약 360개와 참조 카드 약 1,000장을 OKF v0.3으로 마이그레이션한 경험에서 나왔습니다. 첫 번들을 처음부터 만드는 데 걸리는 시간은 측정하지 않았으므로, 소요 시간은 제시하지 않습니다.

![첫 번들은 루트 인덱스가 있는 디렉터리 하나이고, 페이지마다 키 세 개와 인덱스 한 줄이 있으며, 유효성 검사 도구와 직접 만든 검사 도구로 확인합니다.](first-bundle-steps.svg)

## 1단계: 디렉터리 하나를 고르고 경로는 그대로 둡니다

디렉터리 하나가 번들 하나가 됩니다. 방법 가이드나 설계 기록 폴더처럼 사람들이 이미 쓰고 있는 것을 고르세요. 파일을 옮기거나 이름을 바꾸면 안 됩니다. 다른 페이지와 스크립트, 링크가 그 경로를 가리키고 있기 때문입니다. 추가하는 것은 frontmatter와 인덱스 줄뿐이고, 파일 배치는 그대로 둡니다. [디렉터리 하나씩 마이그레이션하기](../adopt/migrate-one-directory-at-a-time.md)와 [경로를 안정적으로 유지하기](../adopt/keep-paths-stable.md)를 참고하세요.

새 프로젝트라서 옮길 디렉터리가 없다면 이 단계는 해당하지 않습니다. 나머지 단계는 그대로 적용되지만, 아무것도 없는 상태에서 쓴 번들은 아직 아무 검사도 거치지 않는 페이지로 금방 채워집니다. [아무것도 없이 시작하는 번들은 초안으로 표시하고, 코드와 테스트가 생기면 모든 검사를 켭니다](starting-from-nothing.md)를 참고하세요.

아직 변환하지 않은 페이지는 그 자리에 두어도 됩니다. `type`이 없는 `.md` 파일은 개념이 아니므로 소비자가 건너뜁니다(OKF v0.3 §3.2). [섞인 번들도 유효합니다](../adopt/mixed-bundles-are-valid.md)를 참고하세요.

## 2단계: 루트 인덱스를 씁니다

frontmatter를 두는 인덱스는 번들 루트의 `index.md`뿐입니다. 키는 모두 선택 사항이지만, 명세는 생산자가 `okf_version`을 선언하도록 권장합니다(OKF v0.3 §8.1). 버전 값은 YAML이 문자열로 읽도록 따옴표로 감싸세요(OKF v0.3 §4).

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

`description`은 파일 이름만 보고 쓰지 말고 페이지를 읽은 뒤에 쓰세요. 읽지 않고 쓴 설명은 인덱스를 보는 모든 사람에게 잘못된 정보를 줍니다. [설명은 페이지를 읽고 쓰기](../frontmatter/write-descriptions-by-reading.md)를 참고하세요. 도구가 읽는 frontmatter가 이미 있는 페이지라면, 맨 위에 키 세 개를 추가하고 기존 키는 그대로 두세요. [기존 키를 깨뜨리지 않고 키 추가하기](../frontmatter/add-keys-without-breaking-existing-ones.md)를 참고하세요.

## 4단계: 모든 페이지에 인덱스 줄을 답니다

항목은 `* [Title](url) - description` 형식이며, 개념의 `description`을 넣는 것이 좋습니다(OKF v0.3 §8). 하위 수준의 `index.md`에는 frontmatter를 두지 않습니다(OKF v0.3 §8). 페이지가 많은 그룹은 루트 인덱스가 한없이 커지지 않도록 별도의 하위 인덱스로 나누세요. [인덱스는 커집니다](../index-and-log/indexes-grow.md)를 참고하세요.

## 5단계: 로그를 시작합니다

`log.md`에는 날짜 제목을 최신 순으로 쓰고, frontmatter는 두지 않습니다(OKF v0.3 §9). 번들의 구조를 바꾸는 변경을 할 때는 그 변경 안에서 로그에 한 줄을 쓰세요. [로그는 같은 변경에 쓰기](../index-and-log/write-the-log-in-the-same-change.md)를 참고하세요.

```markdown
## YYYY-MM-DD

- **Update** Converted the onboarding pages to OKF concepts.
```

이 단계는 명세에서도 선택 사항이고, 실제로도 일부 번들에서만 씁니다. 설계 페이지 번들에는 로그가 있지만, 프로젝트별로 따로 두고 있는 번들 약 20개는 한 번도 로그를 시작하지 않았습니다. 그 번들들의 구조 변경은 커밋 메시지에만 남아 있는데, 그 때문에 문제가 생겼다는 기록은 찾지 못했습니다. 번들을 읽는 사람이 모두 버전 관리 이력도 읽는다면, 이 단계는 건너뛰고 로그는 나중에 추가해도 됩니다.

## 6단계: 검사합니다

명세 리포지토리에 공개된 유효성 검사 도구를 돌리고, 이어서 직접 정한 규칙을 검사합니다. 유효성 검사 도구는 적합성만 확인하고, 직접 정한 규칙은 알지 못합니다. [공식 유효성 검사 도구는 최저선입니다](../checks/the-official-validator-is-a-floor.md)를 참고하세요.

## 첫날부터 적용할 다섯 가지 규칙

1. **`type`, `title`, `description`을 필수로 합니다**. 명세가 요구하는 것은 `type`뿐이지만(OKF v0.3 §4.1), 나머지 둘이 없으면 인덱스에 보여 줄 것이 없습니다. [세 키를 필수로 하기](../frontmatter/require-three-keys.md)를 참고하세요.
2. **타입 어휘를 작은 표로 정합니다**. 타입을 등록하는 중앙 목록이 없으므로(OKF v0.3 §4.1) 직접 정해야 합니다. 표와 검사 도구는 같은 변경에서 바꾸세요. 템플릿에서 복사한 페이지에는 템플릿의 타입이 그대로 남을 수 있으므로 그것도 검사하세요. [타입 어휘를 정하기](../frontmatter/fix-the-type-vocabulary.md)와 [템플릿의 type이 그대로 남은 경우](../frontmatter/template-type-left-behind.md)를 참고하세요.
3. **모든 개념에 인덱스로 닿을 수 있게 하고, 검사가 빠진 줄을 출력하게 합니다**. [모든 개념이 인덱스에서 닿도록 하기](../index-and-log/every-concept-reachable-from-an-index.md)를 참고하세요.
4. **확장 접두사를 지금 정합니다**. 명세는 `x-<producer>-<name>` 형식을 권장합니다(OKF v0.3 §4.1). 접두사를 쓰기 시작한 지 약 하루 반 만에 바꾸었더니, 파일 22개를 고쳐야 했습니다. 해당 번들의 페이지 17개와 로그, 다른 곳의 의사 결정 기록 두 개, 검사 도구와 그 테스트입니다. 그다음 날 도입해 한 번도 바꾸지 않은 추적성 도구의 접두사는 첫날 파일 32개, 일주일 뒤 약 2,100개에 들어 있었습니다. [접두사를 일찍 정하기](../extensions/choose-your-prefix-early.md)를 참고하세요.
5. **규칙은 문장만이 아니라 검사로도 강제합니다**. 검사는 테스트에서, 그리고 변경을 병합하기 전에 돌리세요. 문장으로 적어 둔 규칙만으로는 다른 일을 하는 도중에 한 편집을 놓칩니다. [형식은 문서에 적은 규칙만이 아니라 검사로도 강제하기](../checks/enforce-with-checks-not-prose.md)를 참고하세요.

이 규칙들은 이미 있던 페이지를 마이그레이션하면서 도입한 것입니다. 코드도 테스트도 없이 시작한 한 프로젝트 번들은 다르게 했습니다. 검사를 완화하는 모드로 시작했다가, 약 22시간 뒤 코드와 테스트 결과가 연결되고 검사가 경고를 하나도 보고하지 않게 되었을 때 모든 규칙을 켰습니다. 새 번들은 처음에는 일부 규칙이 검사할 대상 자체가 별로 없습니다. [아무것도 없이 시작하는 번들은 초안으로 표시하고, 코드와 테스트가 생기면 모든 검사를 켭니다](starting-from-nothing.md)를 참고하세요.

검사 도구가 읽는 규칙 파일은 이 정도로 작아도 됩니다.

```yaml
# okf-rules.yaml, read by your own checker
required_keys: [type, title, description]
types: [Overview, Playbook, Reference, Policy, Decision]
extension_prefix: x-acme-
```

실패 메시지가 쓸모 있으려면 추가해야 할 줄을 정확히 보여 줘야 합니다.

```text
onboarding/escalation.md: not reachable from any index
  add this line to onboarding/index.md:
  * [Escalating a ticket](escalation.md) - When and how support staff hand a ticket to the on-call engineer.
```

## 비용과 여기서 멈춰야 할 경우

페이지를 추가할 때마다 인덱스 한 줄이 들고, 검사 도구는 직접 유지해야 하는 코드입니다. 디렉터리에 페이지가 열두 개쯤이고 검색이 이미 그 페이지들을 찾아 준다면, 더 나아가기 전에 [OKF를 쓰지 않아도 되는 경우](when-not-to-use-okf.md)를 읽으세요.

## 근거

근거 수준은 제목의 주장에 대해 `measured`(측정)입니다. 우리 리포지토리의 버전 관리 이력에서, 각 접두사가 들어 있는 파일을 처음 쓴 순간과 그로부터 1, 2, 7, 14, 21일 뒤에 세었습니다. 우리 접두사는 첫날 파일 20개에 있었습니다. 처음 쓴 지 약 34시간 뒤의 이름 변경으로 파일 22개에서 약 35줄이 바뀌었고, 내역은 번들의 페이지 17개, 번들의 로그, 키를 언급한 의사 결정 기록 두 개, 코드 파일 두 개입니다. 추적성 도구의 접두사는 첫날 파일 32개, 하루 뒤 약 290개, 일주일 뒤 약 2,100개, 3주 뒤 약 3,300개에 있었습니다. 이 증가의 대부분은 도구가 여러 번들에 걸쳐 생성하거나 받아들인 문서이며, 손으로 쓰는 번들 하나가 커진 것이 아닙니다. 그 접두사는 바꾸지 않았으므로, 일주일 뒤에 바꾸는 비용은 측정한 작업량이 아니라 파일 수로만 말할 수 있습니다.

이 부분도 측정했습니다. 2단계와 3단계의 예시 번들(루트 인덱스, 페이지 두 개, 로그)을 만들고, 명세와 함께 게시된 공식 유효성 검사 도구와 개념 목록 스크립트를 돌렸습니다. 유효성 검사 도구는 오류 0건, 경고 0건을 보고했고, 스크립트는 두 페이지를 타입과 함께 나열했습니다. 이 결과로 알 수 있는 것은 예시가 명세에 맞는다는 점뿐이고, 다섯 가지 규칙이 옳은지는 알 수 없습니다.

세지 않았고 여전히 경험으로 남는 것은, 시작할 때 이 다섯 가지 규칙을 골라야 한다는 점입니다. 규칙 1, 3, 5는 OKF 도입 결정에 처음부터 들어 있었고, 마이그레이션 내내 적용했습니다. 인덱스 검사가 추가할 줄을 출력하게 된 것은, 페이지를 쓰는 에이전트가 인덱스 항목을 빠뜨리고 경로를 잘못 썼기 때문입니다. 첫 번들에 걸리는 시간은 측정하지 않았습니다.

나중에 프로젝트별로 따로 두고 있는 번들 약 20개를 집계해 보니, 이 페이지의 두 부분은 모든 번들에 들어맞지는 않았습니다. 1단계는 옮길 디렉터리가 있다고 가정하지만, 그 가운데 세 프로젝트는 새 프로젝트라서 디렉터리가 없었고, 번들을 아무것도 없는 상태에서 썼습니다. 5단계는 모든 번들에서 건너뛰었으며, `log.md`가 있는 번들은 하나도 없습니다. 위의 단계는 여전히 주 번들에서 따른 단계입니다.
