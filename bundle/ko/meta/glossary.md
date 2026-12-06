---
type: Reference
title: OKF 용어와 이 가이드의 용어 정리
description: "이 가이드에 나오는 OKF v0.3 용어의 정의와 그 용어를 정의한 명세의 절, 그리고 번들, 개념, 인덱스, 생산자, 소비자처럼 이 가이드에서 한 가지 뜻으로만 쓰는 말을 정리했습니다."
tags: [meta, glossary, specification]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/glossary.md
x-okfbp-source-sha256: "03107587e10fd86070fdbab7d48ac755691ad7ede970b5801b15fbdb058d33bd"
---

# OKF 용어와 이 가이드의 용어 정리

각 OKF 용어에는 그 용어를 정의한 [OKF v0.3 명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)의 절을 적었습니다. 명세의 정의가 짧으면 그대로 인용했으며, 인용문은 영어로 두고 괄호 안에 뜻을 옮겼습니다. 두 번째 표에는 이 가이드에서 늘 한 가지 뜻으로 쓰는 말을 모았습니다.

## 명세의 용어

| 용어 | 뜻 | 절 |
|---|---|---|
| 번들(bundle) | "A self-contained, hierarchical collection of knowledge documents. The unit of distribution." (독립적이고 계층적인 지식 문서의 모음이며, 배포 단위입니다.) git 리포지토리(권장), 아카이브, 더 큰 리포지토리의 하위 디렉터리로 배포합니다. | OKF v0.3 §2, §3 |
| 번들 루트(bundle root) | 번들의 최상위 디렉터리입니다. `/`로 시작하는 경로는 여기서부터 해석합니다. 번들이 더 큰 리포지토리 안에 있을 때는, frontmatter가 있는 번들 루트 `index.md`가 루트를 표시합니다. | OKF v0.3 §2, §6 |
| 개념(concept) | 이름이 `.md`로 끝나고, 예약된 이름이 아니며, frontmatter에 비어 있지 않은 `type`이 있는 파일입니다. 그 밖의 `.md` 파일은 개념으로 다루지 않고 건너뜁니다. | OKF v0.3 §3.2 |
| 개념 ID(concept ID) | "The path of the concept's file within the bundle, with the `.md` suffix removed." (번들 안에서 개념 파일의 경로에서 `.md` 접미사를 뺀 것입니다.) | OKF v0.3 §2 |
| 자산(asset) | `.md`로 끝나지 않는 파일입니다. 링크의 대상이나 경로 필드의 값이 될 수 있으며, 개념이 아닙니다. | OKF v0.3 §3.2 |
| 예약된 이름(reserved names) | `index.md`와 `log.md`입니다. frontmatter에 무엇이 들어 있든 개념이 아닙니다. | OKF v0.3 §3.1 |
| frontmatter | 첫 줄이 정확히 `---`인 줄부터 다음의 정확히 `---`인 줄까지의 YAML 블록입니다. 코어 스키마의 YAML 1.2 매핑으로 파싱되어야 합니다. | OKF v0.3 §4 |
| `type` | 유일하게 항상 필수인 키입니다. `Playbook`이나 `Reference` 같은 짧은 문자열입니다. 중앙에서 등록하지 않으며, 소비자는 알 수 없는 값을 받아들여야 합니다. | OKF v0.3 §4.1 |
| `title`, `description`, `resource`, `tags` | 선택 사항인 frontmatter 키입니다. `description`은 한 문장입니다. `resource`는 개념이 설명하는 원본 자산의 URI입니다. `tags`는 YAML 목록입니다. | OKF v0.3 §4.1 |
| 확장 키(extension key) | 직접 정의하는 키이며, 이름은 `x-<producer>-<name>` 형식입니다. 앞으로 나올 OKF 버전은 `x-` 키를 정의하지 않으며, 파일을 편집하는 생산자는 모르는 키를 보존해야 합니다. | OKF v0.3 §4.1 |
| `index.md` | 어느 수준에서든 둘 수 있는 선택 파일이며, 디렉터리에 무엇이 있는지 제목 아래에 `* [Title](url) - description` 줄로 나열합니다. 번들 루트 인덱스에만 frontmatter가 있습니다. | OKF v0.3 §8 |
| 번들 루트 인덱스의 frontmatter | 선택 사항인 `okf_version`, `title`, `description`, `license`입니다. `description`은 에이전트가 여러 번들 중에서 하나를 고를 때 씁니다. | OKF v0.3 §8.1 |
| `okf_version` | 번들이 선언하는 OKF 버전이며, 루트 인덱스에 따옴표 친 문자열로 적습니다. 소비자는 모르는 버전이라도 가능한 범위에서 읽어야 합니다. | OKF v0.3 §8.1, §12 |
| `log.md` | 선택 사항인 변경 로그입니다. `## YYYY-MM-DD` 제목 아래에 최신 항목부터 문장으로 적으며, frontmatter는 없습니다. | OKF v0.3 §9 |
| 링크(link) | 인라인 또는 참조 형식의 Markdown 링크입니다. "A link asserts an untyped, directed relationship." (링크는 타입이 없고 방향이 있는 관계를 나타냅니다.) `[[wikilink]]`는 링크가 아닙니다. 소비자는 끊어진 링크를 받아들여야 합니다. | OKF v0.3 §2, §6.1 |
| 경로 필드(path field) | 값이 경로인 frontmatter 키입니다. `resource`, `sources[].resource`, `computation`, `executor.resource`, `attester.resource`, `superseded_by`가 있습니다. | OKF v0.3 §6.2 |
| 번들 그래프(bundle graph) | 번들 안의 개념을 가리키는 링크에, 경로 필드가 만드는 간선을 더한 그래프입니다. | OKF v0.3 §6.4 |
| 생산자(producer) / 소비자(consumer) | 번들을 쓰는 쪽 / 읽는 쪽입니다. 명세는 예약된 이름 규칙이나 적합성 규칙처럼, 규칙을 각 쪽이 지켜야 할 의무로 서술합니다. | OKF v0.3 §3.1, §11 |
| `sources` | 콘텐츠가 어디서 왔는지를 나열하는 선택 목록입니다. 각 항목에는 `resource`가 필요합니다. 본문의 주장은 출처의 `id`를 각주 라벨로 써서 인용합니다. | OKF v0.3 §5.1, §4.2 |
| `generated` | `{ by, at }`: 콘텐츠를 누가 만들었는지와, 의미가 마지막으로 바뀐 시각입니다. `by`는 필수입니다. | OKF v0.3 §5.2 |
| `verified` | `{ by, at }` 이벤트의 목록이며, 두 값 모두 필수입니다. 이벤트가 하나뿐이면 매핑 하나로 적어도 됩니다. | OKF v0.3 §5.2 |
| 현재(current) | `at`이 `generated.at`과 같거나 그보다 나중인 `verified` 이벤트입니다. `generated`가 없으면 모든 이벤트가 해당합니다. | OKF v0.3 §5.3 |
| trust tier | 현재 이벤트만 보고 정합니다. unverified(없음), machine-confirmed(`human:`이 아닌 행위자만 있음), human-reviewed(`human:` 행위자가 하나 이상 있음) 중 하나입니다. "Trust tiers are advisory signals, not access control." (trust tier는 접근 제어가 아니라 참고용 신호입니다.) | OKF v0.3 §5.3 |
| trust fields | 명세가 정의한 용어가 아닙니다. 이 가이드에서는 출처와 수명 주기를 나타내는 선택 키(`sources`, `generated`, `verified`, `status`, `stale_after`)를 묶어 부를 때 씁니다. | OKF v0.3 §5 |
| `status` | `draft`, `stable`, `deprecated` 중 하나입니다. 생략하면 `stable`입니다. 모르는 값을 stable로 취급하지 않습니다. | OKF v0.3 §5.4 |
| `superseded_by` | 대체하는 개념을 가리키는 경로 하나입니다. `status`가 `deprecated`일 때만 의미가 있습니다. | OKF v0.3 §5.4 |
| `stale_after` | 절대 시각입니다. 이 시각부터 콘텐츠는 오래된 것으로 봅니다. "a person or a process must check the content again. It does not mean that the content is false." (사람이나 프로세스가 콘텐츠를 다시 확인해야 한다는 뜻이며, 콘텐츠가 거짓이라는 뜻은 아닙니다.) 파싱할 수 없는 값이면 최신으로 취급해서는 안 됩니다. | OKF v0.3 §5.5 |
| 행위자(actor) | 콘텐츠를 만들거나 검증한 주체입니다. 에이전트는 `<producer>/<version>`, 그 밖에는 `<scheme>:<id>`이며 scheme은 `human:`, `team:`, `process:`입니다. 사람이 쓰거나 확인한 콘텐츠에는 `human:`을 써야 합니다. `team:`만으로는 human-reviewed가 되지 않습니다. | OKF v0.3 §7 |
| Attested Computation | 내용이 계산이고 `runtime`이 필수인 개념 타입입니다. 소비자는 `runtime`과 `attester`가 없는 값을 attested로 보여 주어서는 안 됩니다. | OKF v0.3 §10 |
| 적합성(conformance) | 모든 `.md` 파일의 frontmatter가 YAML 매핑으로 파싱되고, `index.md`와 `log.md`가 각각 해당 절을 따르면 번들은 적합합니다. | OKF v0.3 §11 |
| 버전 정책(version policy) | 버전은 `<major>.<minor>` 형태입니다. 1.0 이전에는 마이너 버전에도 호환성이 손상되는 변경이 들어갈 수 있으며, 그런 변경은 모두 변경 절에 나열합니다. 1.0부터는 마이너 버전에 하위 호환되는 변경만 넣습니다. | OKF v0.3 §12 |
| `references/` | 외부 자료의 사본, 실행 지침, 코드 규칙을 두는 관례적인(필수는 아닌) 디렉터리입니다. | OKF v0.3 §6.3 |
| MUST, SHOULD, MAY | 명세는 이 말들을 쓰며, 이 가이드는 각각 요구, 권고, 허용이라는 일반적인 뜻으로 읽습니다. 현재 v0.3 텍스트에는 이 말들을 정의한 문장이 없습니다. | OKF v0.3 (전체 텍스트) |

## 이 가이드에서 한 가지 뜻으로 쓰는 말

| 용어 | 뜻 | 대신 쓰지 않는 말 |
|---|---|---|
| 번들 | 하나의 단위로 배포되는 OKF 파일의 디렉터리 트리 | 리포지토리, vault, 지식 베이스 |
| 개념 | `type`을 선언하는 frontmatter가 붙은 Markdown 파일 하나 | 노트, 문서(본문에서는 "페이지"도 괜찮음. 명세의 정의가 중요한 곳에서는 "개념"으로 씀) |
| 인덱스 | 디렉터리에 무엇이 있는지 나열하는 `index.md` | 목차, README |
| 생산자 / 소비자 | 번들을 쓰는 쪽 / 읽는 쪽. 사람과 도구를 모두 포함 | 작성자 / 사용자 |
| 명세 | 버전을 밝힌 OKF 명세 텍스트 | "표준", "OKF에 따르면" |
| 우리 | 이 가이드의 관리자 | OKF 프로젝트 |
| LLM Wiki | [Andrej Karpathy의 "LLM Wiki" gist](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)에 설명된 패턴. 사람이 모은 원자료를 바탕으로 LLM이 스키마 문서의 안내에 따라 Markdown 위키를 쓰고 관리하며, `index.md`와 `log.md`를 둡니다. OKF를 발표한 글은 OKF가 이 패턴을 정식화한 것이라고 설명하지만, 명세에는 이 용어가 나오지 않습니다. [OKF와 LLM Wiki 패턴](../compare/okf-and-the-llm-wiki-pattern.md)을 참고하세요. | OKF 자체, LLM이 읽을 수 있는 아무 위키 |
| 근거 수준 | 실천 방법과 함정마다 밝히는 `measured`(측정), `experienced`(경험), `anticipated`(예측), `reasoned`(추론) 중 하나. [근거 수준](evidence-levels.md)을 참고하세요. | - |

이 가이드의 관리 주체와 명세와의 관계는 [이 가이드를 관리하는 방법](how-this-guide-is-maintained.md)에 있습니다.
