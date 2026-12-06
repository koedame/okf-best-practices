---
type: Practice
title: 디렉터리 하나씩, 페이지를 읽으면서 마이그레이션합니다
description: 기존 문서 트리를 스크립트로 한 번에 변환하지 마세요. 디렉터리마다 자체 번들로 만들고, 아직 옮기지 않은 페이지를 목록으로 만든 뒤, 누군가 모든 페이지를 읽고 설명을 쓰는 배치로 나누어 옮기세요.
tags: [adoption, migration, descriptions]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/migrate-one-directory-at-a-time.md
x-okfbp-source-sha256: "a90fbf5fd43a3f91e0ea6b846c7cf34370b776a13d2b4cd7dd029156bdd593c2"
---

# 디렉터리 하나씩, 페이지를 읽으면서 마이그레이션합니다

문서의 최상위 디렉터리마다 자체 번들로 만들고, `description`을 쓰기 전에 모든 페이지를 읽을 수 있을 만큼 작은 배치로 페이지를 옮기세요. 트리 전체에 스크립트를 한 번 돌리면 더 빠르지만, 아무도 페이지와 대조해 보지 않은 설명이 생깁니다.

## 있었던 일

OKF를 도입하기로 했을 때 기존 페이지 약 360개에는 OKF frontmatter가 없었습니다. 의사 결정 기록, 방법 가이드, 팀과 프로젝트 메모가 담긴 작은 폴더 몇 개였습니다. 참조 카드 약 1,000장으로 이루어진 별도의 모음도 같은 처리가 필요했습니다.

스크립트라면 모든 페이지에 `type`, `title`, `description`을 몇 분 만에 추가할 수 있었을 것입니다. `title`은 쉽게 만들어 낼 수 있습니다. `description`은 그렇지 않습니다. 읽는 사람이 페이지를 열지 말지 판단하려고 인덱스에서 보는 문장이기 때문입니다(OKF v0.3 §8). 페이지를 읽지 않고 생성한 설명은 파일 이름이 이미 알려 주던 내용을 말하거나, 틀린 내용을 말합니다.

## 우리가 한 일

**디렉터리 하나에 번들 하나.** 문서 폴더 아래의 최상위 디렉터리마다 자체 루트 `index.md`가 있는 번들이 되었습니다. 번들은 더 큰 리포지토리의 하위 디렉터리일 수 있고, frontmatter가 있는 루트 `index.md`가 번들이 시작되는 위치를 나타냅니다(OKF v0.3 §2, §3, §8.1).

```
docs/
  how-to/              <- bundle
    index.md
    restore-a-backup.md
  decisions/           <- bundle
    index.md
    0007-use-a-queue.md
  team/                <- bundle
    index.md
```

```markdown
---
okf_version: "0.3"
title: How-to pages
description: Step-by-step procedures for operating the system, one task per page.
---
```

**백로그 파일.** 아직 옮기지 않은 페이지를 한 줄에 경로 하나씩 모두 적었습니다. 페이지를 옮긴다는 것은 읽고, 키 세 개를 추가하고, 번들 인덱스에 그 줄을 추가하고, 백로그에서 그 줄을 지운다는 뜻이었습니다. 검사 도구는 백로그에 없는 모든 페이지에 완전한 frontmatter를 요구했으므로, 마이그레이션한 페이지가 되돌아갈 수 없었습니다([섞인 번들도 유효합니다](mixed-bundles-are-valid.md) 참고).

```
# Pages not yet in OKF form. Delete a line when the page has
# type, title, description and a line in its bundle's index.
how-to/restore-a-backup.md
decisions/0007-use-a-queue.md
```

**디렉터리별 배치.** 백로그를 페이지 약 30~60개씩의 배치로 나누었고, 각 배치는 디렉터리 하나이거나 그 일부였으며, 배치마다 별도의 작업으로 실행했습니다. 모든 배치에서 LLM 에이전트가 페이지를 한 번에 하나씩 읽고 각 페이지의 내용에 따라 설명을 썼습니다. 참조 카드 약 1,000장은 약 125장씩 8개의 배치로 넣었습니다. 배치는 여유 용량이 있을 때만 도는 낮은 우선순위의 작업이어서 다른 작업과 경쟁하지 않았습니다.

![백로그는 여유 용량을 기다리며 닷새를 보냈고, 이후 약 2.5시간 만에 비었습니다.](migrate-one-directory-at-a-time.svg)

백로그는 닷새 동안 거의 줄지 않다가, 여유 용량이 생기자 약 두 시간 반 만에 비었습니다. 카드 1,000장은 같은 날 끝났고, 8개의 배치는 서로 약 20분 안에 들어갔습니다. 결정한 날부터 마이그레이션 전체에 엿새가 걸렸습니다. 파일 이름과 위치는 그대로 두었습니다([경로를 안정적으로 유지하기](keep-paths-stable.md) 참고).

백로그가 0이 되었을 때 그 파일과 그것을 읽는 코드를 지웠으므로, 새 페이지를 거기에 보류해 둘 수 없습니다.

## 든 비용과, 하지 말아야 할 때

- **처리량은 읽는 속도입니다.** 페이지 60개의 배치는 읽기 60번의 비용입니다. 그것이 목적이었지만 그만큼을 예산에 잡아 두세요.
- **인덱스는 페이지당 한 줄씩 커집니다.** 우리 인덱스 중 둘은 200줄을 넘었습니다. [인덱스는 커집니다](../index-and-log/indexes-grow.md)를 참고하세요.
- **백로그는 일시적인 예외입니다.** 비었을 때 지워야만 안전합니다.

페이지가 수십 개라면 백로그와 배치를 건너뛰고 한 번에 변환해도 됩니다. 이때도 각 페이지는 읽어야 합니다. 요약 줄처럼 누군가 이미 손으로 쓴 기존 필드에서 설명을 가져올 수 있다면 스크립트로 한 번에 돌려도 잃는 것이 적지만, 먼저 표본을 확인하세요. 모든 페이지를 읽는 이유는 [설명은 페이지를 읽고 쓰기](../frontmatter/write-descriptions-by-reading.md)에 있습니다.

## 근거

`experienced`이며, 실험으로 측정한 것은 아닙니다. 페이지 수는 백로그 파일의 기록에서 나왔습니다. 결정한 날에는 약 360줄, 엿새 뒤에는 0줄이었습니다. 스크립트로 변환한 경우와 비교하지는 않았으므로, 생성된 설명 중 몇 개가 틀렸을지는 말할 수 없습니다.
