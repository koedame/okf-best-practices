---
type: Overview
title: OKF는 YAML frontmatter가 붙은 Markdown 파일의 디렉터리입니다
description: OKF 번들은 Markdown 파일로 이루어진 디렉터리 트리이며, frontmatter에 비어 있지 않은 type이 선언된 파일이 개념이 됩니다. 명세는 그 밖에 요구하는 것이 거의 없고, 규범이 되는 본문은 명세 리포지토리의 SPEC.md입니다.
tags: [okf, specification, bundle]
x-okfbp-nav-title: "OKF란"
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/what-is-okf.md
x-okfbp-source-sha256: "25f07805a34e4af08fd6b10cbe712c2b846506aeb2740fd0c5aa7c269a2788c1"
---

# OKF는 YAML frontmatter가 붙은 Markdown 파일의 디렉터리입니다

Open Knowledge Format(OKF)에서는 지식을 Markdown 파일로 디렉터리에 담고, 파일마다 맨 앞에 YAML frontmatter 블록을 둡니다. frontmatter에 비어 있지 않은 `type`을 선언한 파일이 개념이 되며, 그 밖의 규칙은 거의 모두 선택 사항입니다.

OKF는 LLM이 Markdown 페이지로 된 위키를 쓰고 관리하는 LLM Wiki 패턴을 정식 형식으로 만든 것으로 소개되었습니다. [OKF를 발표한 글](https://cloud.google.com/blog/products/data-analytics/how-the-open-knowledge-format-can-improve-data-sharing)은 OKF를 "an open specification that formalizes the LLM-wiki pattern into a portable, interoperable format."(LLM Wiki 패턴을 이식할 수 있고 상호 운용할 수 있는 형식으로 정식화한 공개 명세)이라고 부릅니다. 둘이 어떻게 다른지는 [LLM Wiki는 프롬프트 하나로 시작하고, OKF는 다른 도구가 기댈 수 있도록 그 형태를 고정합니다](../compare/okf-and-the-llm-wiki-pattern.md)에서 다룹니다.

이 페이지에서 다루는 것은 OKF 버전 0.3입니다. 규범이 되는 본문은 [OKF 명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)이고, 이 가이드는 비공식 자료로 규범적 효력이 없습니다.

## 번들은 배포 단위입니다

명세는 [번들](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)을 "a self-contained, hierarchical collection of knowledge documents. The unit of distribution."(자기완결적이고 계층적인 지식 문서의 모음. 배포의 단위.)로 정의합니다(OKF v0.3 §2). 번들은 git 리포지토리(명세가 권장하는 방식), tar나 zip 아카이브, 또는 더 큰 리포지토리의 하위 디렉터리로 배포할 수 있습니다(OKF v0.3 §3). 하위 디렉터리로 배포할 때는 번들 루트에 frontmatter가 있는 `index.md`를 두어 번들이 어디서 시작하는지 표시합니다(OKF v0.3 §2).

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

위 파일들은 다음 규칙에 따라 구분합니다(OKF v0.3 §3.1, §3.2).

- 이름이 `.md`로 끝나고, 예약된 이름이 아니며, frontmatter에 비어 있지 않은 `type`이 있는 파일이 개념입니다.
- frontmatter가 없거나 `type`이 없는 파일은 개념이 아닙니다. 소비자는 이런 파일을 건너뛰고 적합성 판단에도 넣지 않으며, 유효성 검사 도구는 경고를 내야 합니다. 그래서 번들 안에 `README.md`를 두어도 됩니다.
- `.md`로 끝나지 않는 파일은 자산입니다. 링크의 대상이나 경로 필드의 값이 될 수 있습니다.
- 이름이 `.`로 시작하는 파일과 디렉터리는 번들에 포함되지 않으며, 번들 루트 밖을 가리키는 심볼릭 링크도 따라가지 않습니다.
- `index.md`와 `log.md`는 예약되어 있습니다. 생산자는 이 이름을 개념에 써서는 안 되고, 소비자는 어떤 frontmatter가 들어 있든 이 파일을 개념으로 취급해서는 안 됩니다.

개념은 번들 안의 경로에서 `.md`를 뺀 문자열로 식별합니다(OKF v0.3 §2). 위 트리라면 `onboarding/first-week`가 개념 ID가 됩니다.

## 개념에 필요한 키는 하나입니다

frontmatter는 `---`만 있는 첫 줄에서 시작해 다음에 나오는 `---`만 있는 줄에서 끝나며, 핵심 스키마를 쓴 YAML 1.2 매핑으로 파싱되어야 합니다(OKF v0.3 §4). 최소 요건은 명세에 분명히 적혀 있습니다. "`type` is the only key that is always required. A concept that has only `type` is fully conformant."(`type`은 항상 필수인 유일한 키입니다. `type`만 있는 개념도 완전히 적합합니다.) (OKF v0.3 §4.1)

```markdown
---
type: Playbook
title: First week for new support staff
description: The accounts, shadowing sessions and reading a new support engineer completes in the first five working days.
tags: [onboarding, support]
---

# First week for new support staff
```

`type`에 쓸 수 있는 값을 한곳에서 관리하는 목록은 없으며, 소비자는 처음 보는 타입도 받아들여야 합니다(OKF v0.3 §4.1). `title`, `description`(한 문장), `resource`, `tags`는 선택 사항입니다. 직접 정한 키에는 `x-` 접두사를 붙이는데, 앞으로 나올 OKF 버전도 이 접두사로 시작하는 키는 정의하지 않습니다(OKF v0.3 §4.1). 본문은 CommonMark이고, GitHub Flavored Markdown의 표와 각주를 쓸 수 있습니다(OKF v0.3 §4.2).

## 인덱스와 로그는 형태가 정해진 선택 파일입니다

`index.md`는 어느 수준에든 둘 수 있습니다. 본문은 제목과 그 아래의 `* [Title](url) - description` 줄들로 이루어지고, 각 항목에는 개념의 `description`을 넣는 것이 좋습니다(OKF v0.3 §8). frontmatter가 있는 것은 번들 루트의 인덱스뿐이며, `okf_version`, `title`, `description`, `license`가 들어갈 수 있고 모두 선택 사항입니다. 다만 명세는 각 번들에 `okf_version`이 있는 루트 인덱스를 두는 것이 좋다고 말합니다(OKF v0.3 §8.1).

`log.md`에는 `## YYYY-MM-DD` 제목을 달고 최신 날짜부터 변경 내용을 적습니다. 항목은 산문으로 쓰고 frontmatter는 두지 않습니다(OKF v0.3 §9).

## 링크에는 타입이 없고, 신뢰 필드는 선택 사항입니다

링크는 평범한 Markdown 링크입니다. "A link asserts an untyped, directed relationship."(링크는 타입이 없는 방향 관계를 나타냅니다.) (OKF v0.3 §2) `[[wikilink]]`는 링크가 아닙니다(OKF v0.3 §6.1). `/`로 시작하는 경로는 번들 루트 기준, 그 밖의 경로는 링크가 있는 파일의 디렉터리 기준으로 해석하며, 소비자는 두 형식을 모두 처리할 수 있어야 합니다(OKF v0.3 §6).

출처와 수명 주기에 관한 키(`sources`, `generated`, `verified`, `status`, `stale_after`)는 모두 선택 사항입니다(OKF v0.3 §5). 이 키로 계산한 trust tier는 "are advisory signals, not access control."(참고용 신호이며 접근 제어가 아닙니다.) (OKF v0.3 §5.3)

## 적합성에 필요한 것은 두 가지입니다

모든 `.md` 파일의 frontmatter가 YAML 매핑으로 파싱되고, 예약된 파일이 해당 절의 규정을 따르면 번들은 적합합니다(OKF v0.3 §11). 선택 필드가 없거나, 모르는 타입이나 확장 키가 있거나, 끊어진 링크가 있거나, `index.md`가 없다는 이유로 소비자가 번들을 거부해서는 안 됩니다(OKF v0.3 §11). 적합한 번들이라도 직접 정해야 할 것이 남는데, 이는 [명세가 정하지 않고 남겨 두는 것](what-the-spec-leaves-to-you.md)에 정리했습니다.

## 명세 원문은 어디에 있나

규범이 되는 본문은 [명세 리포지토리](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)에 있는 `SPEC.md`이며, 라이선스는 Apache-2.0입니다. 명세를 바꾸자고 제안하려면 그 리포지토리에 이슈를 여는 것부터 시작합니다.

OKF는 아직 1.0 전입니다. 1.0 전까지는 마이너 버전에서도 호환성이 손상되는 변경이 들어올 수 있으며, 그런 변경은 빠짐없이 명세의 Changes 절에 적어야 합니다(OKF v0.3 §12). 1.0이 언제 나올지는 명세에 나와 있지 않습니다.

OKF를 요약한 사이트는 여럿 있지만 이전 버전 기준으로 쓰였을 수 있으니, 어느 버전을 설명하는지 먼저 확인하세요. 이 가이드를 포함해 어떤 요약이든 명세와 다르면 명세를 따릅니다.

OKF가 지금 가진 문서에 맞는지는 [이점과 비용](benefits-and-costs.md)을 읽고 판단하세요. 디렉터리 하나로 직접 해 보려면 [첫 번들](your-first-bundle.md)을 따라 하면 되고, 용어의 정의는 [용어집](../meta/glossary.md)에 있습니다.
