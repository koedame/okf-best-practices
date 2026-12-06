---
type: Overview
title: OKF는 YAML frontmatter가 붙은 Markdown 파일의 디렉터리입니다
description: OKF 번들은 Markdown 파일로 이루어진 디렉터리 트리이며, frontmatter에 비어 있지 않은 type이 선언된 파일이 개념이 됩니다. 명세는 그 밖에 요구하는 것이 거의 없고, 규범이 되는 본문은 명세 리포지토리의 SPEC.md입니다.
tags: [okf, specification, bundle]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/what-is-okf.md
x-okfbp-source-sha256: "50e559eedd9ab8dc7f941a54659028d00cf8d4301d9ec145ebcfd7f6c6cebb5a"
---

# OKF는 YAML frontmatter가 붙은 Markdown 파일의 디렉터리입니다

Open Knowledge Format(OKF)은 지식을 Markdown 파일의 디렉터리로 저장합니다. 각 파일은 YAML frontmatter 블록으로 시작합니다. frontmatter에 비어 있지 않은 `type`을 선언한 파일이 개념이고, 형식의 나머지는 거의 모두 선택 사항입니다.

이 페이지는 OKF 버전 0.3을 설명합니다. 규범이 되는 본문은 [OKF 명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)입니다. 이 가이드는 비공식이며 규범이 아닙니다.

## 번들은 배포의 단위입니다

명세는 [번들](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)을 "a self-contained, hierarchical collection of knowledge documents. The unit of distribution."(자기완결적이고 계층적인 지식 문서의 모음. 배포의 단위.)로 정의합니다(OKF v0.3 §2). 번들은 git 리포지토리(명세가 권장하는 방식), tar나 zip 아카이브, 또는 더 큰 리포지토리의 하위 디렉터리로 배포할 수 있습니다(OKF v0.3 §3). 하위 디렉터리인 경우에는 frontmatter가 있는 번들 루트의 `index.md`가 번들이 시작되는 위치를 나타냅니다(OKF v0.3 §2).

![type이 비어 있지 않은 Markdown 파일만 개념입니다. index.md와 log.md는 예약되어 있고, 나머지 파일은 자산으로 다루거나 건너뜁니다.](bundle-anatomy.svg)

```text
acme-handbook/
├── index.md              # bundle-root index; frontmatter declares okf_version
├── log.md                # change log with dated headings, newest first
├── onboarding/
│   ├── index.md          # lower-level index, no frontmatter
│   └── first-week.md     # concept: frontmatter with type: Playbook
├── reference/
│   └── billing-api.md    # concept: type: Reference
├── README.md             # no type, so not a concept; consumers skip it
├── diagrams/flow.png     # not a .md file, so an asset
└── .drafts/              # starts with a dot, so not part of the bundle
```

이 파일들을 가르는 규칙은 다음과 같습니다(OKF v0.3 §3.1, §3.2).

- 이름이 `.md`로 끝나고, 예약된 이름이 아니며, frontmatter에 비어 있지 않은 `type`이 있는 파일이 개념입니다.
- frontmatter가 없거나 `type`이 없는 파일은 개념이 아닙니다. 소비자는 그 파일을 건너뛰고, 적합성에는 영향이 없으며, 유효성 검사 도구는 경고해야 합니다. 번들 안에 `README.md`를 둘 수 있는 것은 이 때문입니다.
- `.md`로 끝나지 않는 파일은 자산입니다. 링크의 대상이나 경로 필드의 값이 될 수 있습니다.
- 이름이 `.`로 시작하는 파일과 디렉터리는 번들에 포함되지 않습니다. 번들 루트 밖으로 나가는 심볼릭 링크는 따라가지 않습니다.
- `index.md`와 `log.md`는 예약되어 있습니다. 생산자는 이 이름을 개념에 써서는 안 되고, 소비자는 어떤 frontmatter가 들어 있든 이 파일을 개념으로 취급해서는 안 됩니다.

개념은 번들 안의 경로에서 `.md`를 뺀 것으로 식별합니다(OKF v0.3 §2). 위 트리에서 `onboarding/first-week`가 개념 ID입니다.

## 개념에 필요한 키는 하나입니다

frontmatter는 정확히 `---`만 있는 첫 줄에서 시작해 그다음 `---`만 있는 줄에서 끝나며, 핵심 스키마를 쓴 YAML 1.2 매핑으로 파싱되어야 합니다(OKF v0.3 §4). 최소 요건에 대해 명세는 분명하게 말합니다. "`type` is the only key that is always required. A concept that has only `type` is fully conformant."(`type`은 항상 필수인 유일한 키입니다. `type`만 있는 개념도 완전히 적합합니다.) (OKF v0.3 §4.1)

```markdown
---
type: Playbook
title: First week for new support staff
description: The accounts, shadowing sessions and reading a new support engineer completes in the first five working days.
tags: [onboarding, support]
---

# First week for new support staff
```

`type` 값의 중앙 목록은 없고, 소비자는 모르는 타입도 받아들여야 합니다(OKF v0.3 §4.1). `title`, `description`(한 문장), `resource`, `tags`는 선택 사항입니다. 직접 정한 키에는 `x-` 접두사를 붙이며, 이 접두사는 앞으로 나올 OKF 버전에서도 쓰지 않습니다(OKF v0.3 §4.1). 본문은 CommonMark이고, GitHub Flavored Markdown의 표와 각주를 쓸 수 있습니다(OKF v0.3 §4.2).

## 인덱스와 로그는 형태가 정해진 선택 파일입니다

`index.md`는 어느 수준에든 둘 수 있습니다. 본문은 제목과 그 아래의 `* [Title](url) - description` 줄들로 이루어지고, 각 항목에는 개념의 `description`을 넣는 것이 좋습니다(OKF v0.3 §8). frontmatter가 있는 것은 번들 루트의 인덱스뿐이며, `okf_version`, `title`, `description`, `license`가 들어갈 수 있고 모두 선택 사항입니다. 다만 명세는 각 번들에 `okf_version`이 있는 루트 인덱스를 두는 것이 좋다고 말합니다(OKF v0.3 §8.1).

`log.md`는 `## YYYY-MM-DD` 제목 아래에 최신 날짜부터 변경을 기록합니다. 항목은 산문이고 frontmatter는 없습니다(OKF v0.3 §9).

## 링크에는 타입이 없고, 신뢰 필드는 선택 사항입니다

링크는 평범한 Markdown 링크입니다. "A link asserts an untyped, directed relationship."(링크는 타입이 없는 방향 관계를 나타냅니다.) (OKF v0.3 §2) `[[wikilink]]`는 링크가 아닙니다(OKF v0.3 §6.1). `/`로 시작하는 경로는 번들 루트를 기준으로, 그 밖의 경로는 파일 자신의 디렉터리를 기준으로 해석하며, 소비자는 두 가지를 모두 해석해야 합니다(OKF v0.3 §6).

출처와 수명 주기에 관한 키(`sources`, `generated`, `verified`, `status`, `stale_after`)는 모두 선택 사항입니다(OKF v0.3 §5). 이 키로 계산한 trust tier는 "are advisory signals, not access control."(참고용 신호이며 접근 제어가 아닙니다.) (OKF v0.3 §5.3)

## 적합성에 필요한 것은 두 가지입니다

모든 `.md` 파일의 frontmatter가 YAML 매핑으로 파싱되고 예약된 파일이 해당 절을 따르면 번들은 적합합니다(OKF v0.3 §11). 소비자는 선택 필드 누락, 알 수 없는 타입, 알 수 없는 확장 키, 끊어진 링크, `index.md` 누락을 이유로 번들을 거부해서는 안 됩니다(OKF v0.3 §11). 적합한 번들이라도 직접 정해야 하는 것이 있으며, [명세가 정하지 않고 남겨 두는 것](what-the-spec-leaves-to-you.md)에 정리했습니다.

## 명세를 읽는 곳

규범이 되는 본문은 [명세 리포지토리](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)의 `SPEC.md`이며 Apache-2.0 라이선스입니다. 명세의 변경 제안은 그 리포지토리의 이슈로 시작합니다.

OKF는 아직 1.0에 이르지 않았습니다. 1.0 이전에는 마이너 버전에서 호환성이 손상되는 변경이 있을 수 있고, 그 변경은 모두 명세의 Changes 절에 적어야 합니다(OKF v0.3 §12). 명세는 1.0이 언제 나올지 밝히지 않습니다.

다른 사이트도 OKF를 요약하는데, 요약은 이전 버전을 설명하고 있을 수 있습니다. 요약이 가리키는 버전을 확인하세요. 이 가이드를 포함해 요약이 명세와 다르면 명세가 옳습니다.

OKF가 지금의 문서에 맞는지 판단하려면 [이점과 비용](benefits-and-costs.md)을 읽으세요. 디렉터리 하나에 시험해 보려면 [첫 번째 번들](your-first-bundle.md)을 따라 하세요. 용어는 [용어집](../meta/glossary.md)에 정의되어 있습니다.
