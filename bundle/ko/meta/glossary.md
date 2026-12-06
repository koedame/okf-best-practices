---
type: Reference
title: OKF 용어와 이 가이드가 쓰는 말의 용어집
description: "이 가이드가 쓰는 OKF v0.3 용어의 정의와 각 용어를 정의한 명세의 절, 그리고 번들, 개념, 인덱스, 생산자, 소비자처럼 이 가이드가 한 가지 뜻으로만 쓰는 말을 정리했습니다."
tags: [meta, glossary, specification]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/glossary.md
x-okfbp-source-sha256: "ed651d3006b4718f66c02b3a4298006e44a0b8a420cdd5e3427150ee57e18291"
---

# OKF 용어와 이 가이드가 쓰는 말의 용어집

아래의 OKF 용어마다 그 용어를 정의한 [OKF v0.3 명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)의 절을 적었습니다. 명세 자신의 말이 짧으면 그대로 인용했으며, 인용문은 영어 그대로 두고 괄호 안에 뜻을 옮겼습니다. 두 번째 표는 이 가이드가 언제나 한 가지 뜻으로 쓰는 말을 나열합니다.

## 명세의 용어

| 용어 | 뜻 | 절 |
|---|---|---|
| 번들(bundle) | "A self-contained, hierarchical collection of knowledge documents. The unit of distribution." (독립적이고 계층적인 지식 문서의 모음이며, 배포 단위입니다.) git 리포지토리(권장), 아카이브, 더 큰 리포지토리의 하위 디렉터리로 배포합니다. | OKF v0.3 §2, §3 |
| 번들 루트(bundle root) | 번들의 최상위 디렉터리입니다. `/`로 시작하는 경로는 여기서부터 해석합니다. 번들이 더 큰 리포지토리 안에 있을 때는, frontmatter가 있는 번들 루트 `index.md`가 루트를 표시합니다. | OKF v0.3 §2, §6 |
| 개념(concept) | 이름이 `.md`로 끝나고, 예약된 이름이 아니며, frontmatter에 비어 있지 않은 `type`이 있는 파일입니다. 다른 `.md` 파일은 건너뜁니다. | OKF v0.3 §3.2 |
| 개념 ID(concept ID) | "The path of the concept's file within the bundle, with the `.md` suffix removed." (번들 안에서 개념 파일의 경로에서 `.md` 접미사를 뺀 것입니다.) | OKF v0.3 §2 |
| 자산(asset) | `.md`로 끝나지 않는 파일입니다. 링크의 대상이나 경로 필드의 값이 될 수 있으며, 개념이 아닙니다. | OKF v0.3 §3.2 |
| 예약된 이름(reserved names) | `index.md`와 `log.md`입니다. 어떤 frontmatter가 들어 있든 개념이 아닙니다. | OKF v0.3 §3.1 |
| frontmatter | 첫 줄이 정확히 `---`인 줄부터 다음의 정확히 `---`인 줄까지의 YAML 블록입니다. 코어 스키마의 YAML 1.2 매핑으로 파싱되어야 합니다. | OKF v0.3 §4 |
| `type` | 언제나 필수인 유일한 키입니다. `Playbook`이나 `Reference` 같은 짧은 문자열입니다. 중앙에서 등록하지 않으며, 소비자는 알 수 없는 값을 받아들여야 합니다. | OKF v0.3 §4.1 |
| `title`, `description`, `resource`, `tags` | 선택 사항인 frontmatter 키입니다. `description`은 한 문장입니다. `resource`는 바탕이 되는 자산의 URI입니다. `tags`는 YAML 목록입니다. | OKF v0.3 §4.1 |
| 확장 키(extension key) | 직접 정의하는 키이며 이름은 `x-<producer>-<name>` 형태입니다. 이후의 OKF 버전은 `x-` 키를 정의하지 않으며, 파일을 편집하는 생산자는 모르는 키를 보존해야 합니다. | OKF v0.3 §4.1 |
| `index.md` | 어느 수준에서든 둘 수 있는 선택 파일이며, 디렉터리가 담은 것을 제목 아래에 `* [Title](url) - description` 줄로 나열합니다. 번들 루트 인덱스에만 frontmatter가 있습니다. | OKF v0.3 §8 |
| 번들 루트 인덱스의 frontmatter | 선택 사항인 `okf_version`, `title`, `description`, `license`입니다. `description`은 에이전트가 많은 번들 중에서 고르는 데 쓰입니다. | OKF v0.3 §8.1 |
| `okf_version` | 번들이 선언하는 OKF 버전이며, 루트 인덱스에 따옴표 친 문자열로 적습니다. 소비자는 알 수 없는 버전을 최선을 다해 읽어야 합니다. | OKF v0.3 §8.1, §12 |
| `log.md` | 선택 사항인 변경 기록이며, `## YYYY-MM-DD` 제목, 최신순, 산문 항목으로 이루어지고 frontmatter는 없습니다. | OKF v0.3 §9 |
| 링크(link) | 인라인 또는 참조 형식의 Markdown 링크입니다. "A link asserts an untyped, directed relationship." (링크는 타입 없는 방향 관계를 주장합니다.) `[[wikilink]]`는 링크가 아닙니다. 소비자는 끊어진 링크를 받아들여야 합니다. | OKF v0.3 §2, §6.1 |
| 경로 필드(path field) | 값이 경로인 frontmatter 키입니다. `resource`, `sources[].resource`, `computation`, `executor.resource`, `attester.resource`, `superseded_by`가 있습니다. | OKF v0.3 §6.2 |
| 번들 그래프(bundle graph) | 번들 안의 개념으로 가는 링크에 경로 필드가 주는 간선을 더한 것입니다. | OKF v0.3 §6.4 |
| 생산자(producer) / 소비자(consumer) | 번들을 쓰는 쪽 / 읽는 쪽입니다. 명세는 예약된 이름 규칙이나 적합성 규칙처럼 각 쪽에 대한 의무로 규칙을 서술합니다. | OKF v0.3 §3.1, §11 |
| `sources` | 콘텐츠가 어디서 왔는지를 나열하는 선택 목록입니다. 각 항목에는 `resource`가 필요합니다. 주장은 출처의 `id`를 각주 라벨로 써서 출처를 인용합니다. | OKF v0.3 §5.1, §4.2 |
| `generated` | `{ by, at }`: 콘텐츠를 누가 만들었는지, 그리고 뜻이 마지막으로 바뀐 때가 언제인지입니다. `by`는 필수입니다. | OKF v0.3 §5.2 |
| `verified` | `{ by, at }` 이벤트의 목록이며 두 값 모두 필수입니다. 이벤트가 하나이면 매핑 하나로 적어도 됩니다. | OKF v0.3 §5.2 |
| 현재(current) | `at`이 `generated.at`과 같거나 그보다 나중인 `verified` 이벤트이며, `generated`가 없으면 모든 이벤트가 해당합니다. | OKF v0.3 §5.3 |
| trust tier | 현재 이벤트만으로 계산합니다. 검증되지 않음(없음), 기계가 확인함(`human:`이 아닌 행위자만 있음), 사람이 검토함(`human:` 행위자가 하나 이상 있음)입니다. "Trust tiers are advisory signals, not access control." (trust tier는 접근 제어가 아니라 참고용 신호입니다.) | OKF v0.3 §5.3 |
| trust fields | 명세가 정의한 용어가 아닙니다. 이 가이드는 선택 사항인 출처와 수명 주기 키(`sources`, `generated`, `verified`, `status`, `stale_after`)를 가리키는 데 씁니다. | OKF v0.3 §5 |
| `status` | `draft`, `stable`, `deprecated` 중 하나입니다. 생략하면 `stable`입니다. 알 수 없는 값은 stable로 취급하지 않습니다. | OKF v0.3 §5.4 |
| `superseded_by` | 대체하는 개념을 가리키는 경로 하나입니다. `status`가 `deprecated`일 때만 의미가 있습니다. | OKF v0.3 §5.4 |
| `stale_after` | 절대 시각입니다. 그 시각이거나 그 이후이면 콘텐츠는 오래된 것입니다. "a person or a process must check the content again. It does not mean that the content is false." (사람이나 프로세스가 콘텐츠를 다시 확인해야 한다는 뜻이며, 콘텐츠가 거짓이라는 뜻은 아닙니다.) 파싱할 수 없는 값을 최신으로 취급해서는 안 됩니다. | OKF v0.3 §5.5 |
| 행위자(actor) | 콘텐츠를 만들거나 검증한 쪽입니다. 에이전트는 `<producer>/<version>`, 그 밖에는 `<scheme>:<id>`이며 scheme은 `human:`, `team:`, `process:`입니다. 사람이 쓰거나 확인한 콘텐츠에는 `human:`을 써야 합니다. `team:`은 사람이 검토함에 이르지 못합니다. | OKF v0.3 §7 |
| Attested Computation | 내용이 계산이며 `runtime`이 필수인 개념 타입입니다. 소비자는 `runtime`과 `attester`가 없는 값을 attested로 보여 주어서는 안 됩니다. | OKF v0.3 §10 |
| 적합성(conformance) | 모든 `.md` 파일의 frontmatter가 YAML 매핑으로 파싱되고 `index.md`와 `log.md`가 각자의 절을 따를 때 번들은 적합합니다. | OKF v0.3 §11 |
| 버전 정책(version policy) | 버전은 `<major>.<minor>` 형태입니다. 1.0 이전에는 마이너 버전에 호환성이 손상되는 변경이 들어 있을 수 있으며, 변경 절에 모두 나열됩니다. 1.0부터는 마이너 버전이 하위 호환되는 변경만 더합니다. | OKF v0.3 §12 |
| `references/` | 외부 자료의 사본, 실행 지침, 코드 규칙을 두는 관례적인(필수는 아닌) 디렉터리입니다. | OKF v0.3 §6.3 |
| MUST, SHOULD, MAY | 명세는 이 말들을 쓰며, 이 가이드는 이를 각각 요구, 권고, 허용이라는 일반적인 뜻으로 읽습니다. 현재 v0.3 텍스트에는 이 말들을 정의하는 문장이 없습니다. | OKF v0.3 (전체 텍스트) |

## 이 가이드가 한 가지 뜻으로 쓰는 말

| 용어 | 쓰는 곳 | 쓰지 않는 것 |
|---|---|---|
| 번들 | 하나의 단위로 배포되는 OKF 파일의 디렉터리 트리 | 리포지토리, vault, 지식 베이스 |
| 개념 | `type`을 선언하는 frontmatter가 붙은 Markdown 파일 하나 | 노트, 문서(본문에서는 "페이지"도 괜찮음. 명세의 정의가 중요한 곳에서는 "개념"으로 씀) |
| 인덱스 | 디렉터리가 담은 것을 나열하는 `index.md` | 목차, README |
| 생산자 / 소비자 | 번들을 쓰는 쪽 / 읽는 쪽. 사람이든 도구든 | 작성자 / 사용자 |
| 명세 | 버전을 밝힌 OKF 명세 텍스트 | "표준", "OKF에 따르면" |
| 우리 | 이 가이드의 관리자들 | OKF 프로젝트 |
| 근거 수준 | 방법과 함정마다 밝히는 `measured`, `experienced`, `anticipated`, `reasoned` 중 하나. [근거 수준](evidence-levels.md)을 참고하세요. | - |

이 가이드를 누가 관리하는지, 명세와 어떤 관계인지는 [이 가이드를 관리하는 방법](how-this-guide-is-maintained.md)에 있습니다.
