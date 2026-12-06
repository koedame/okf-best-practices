---
type: Comparison
title: 일반 Markdown 대비 OKF가 주는 것은 타입, 인덱스, 검사입니다
description: "OKF 페이지는 frontmatter 몇 줄이 붙은 일반 Markdown 페이지입니다. 차이는 모든 페이지에 타입이 있고, 모든 디렉터리가 페이지 목록을 가질 수 있으며, 검사 도구가 이 둘을 강제할 수 있다는 점입니다. 인덱스를 읽는 사람도 검사 도구를 돌리는 사람도 없다면 일반 Markdown으로 충분합니다."
tags: [markdown, index, checks, comparison]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /compare/okf-and-plain-markdown.md
x-okfbp-source-sha256: "ca641dc02149d8b4581d0d987020182014de2b5e76eefa112f9eb1e1e72e967f"
---

# 일반 Markdown 대비 OKF가 주는 것은 타입, 인덱스, 검사입니다

OKF는 Markdown을 대체하지 않습니다. 개념은 `type`을 선언하는 YAML frontmatter가 붙은 Markdown 파일입니다 (OKF v0.3 §3.2, §4.1). 일반 Markdown보다 얻는 것은 모든 페이지의 타입, 모든 디렉터리의 인덱스, 그리고 이 둘을 기계로 검사할 수 있다는 점입니다. 치르는 것은 페이지마다 인덱스의 한 줄, 그리고 돌려야 하는 검사 도구입니다.

우리는 기존 일반 Markdown 페이지 약 360개를 디렉터리 하나씩 OKF로 옮겼고, 그 뒤로 새 페이지는 OKF로 씁니다.

## 일반 Markdown이 더 나은 점

- **부담이 없습니다.** 새 페이지는 새 파일입니다. 쓸 frontmatter도, 추가할 인덱스 줄도, 통과할 검사도 없습니다.
- **모든 도구가 똑같이 읽습니다.** 렌더러, 위키, 사이트 생성기, 크기 제한은 모두 페이지가 내용으로 시작하리라 기대합니다. 파일을 다른 곳으로 보낼 때 가장 먼저 깨지는 것이 frontmatter입니다 ([frontmatter가 내보내기를 깨뜨립니다](../adopt/frontmatter-breaks-exports.md) 참고).
- **버전 변동이 없습니다.** Markdown은 쓰는 중에 바뀌지 않습니다. OKF는 1.0 이전이고, 마이너 버전에 호환성이 깨지는 변경이 들어 있을 수 있습니다 (OKF v0.3 §12). [두 번의 업그레이드에서 호환성이 깨진 네 가지](../versions/four-breaking-changes-in-two-upgrades.md)를 참고하세요.
- **검색이 똑같이 동작합니다.** 우리 테스트에서 에이전트는 같은 질문 24개에 일반 페이지와 OKF 형태의 페이지 모두에서 똑같이 잘 답했습니다 ([OKF와 검색](okf-and-search.md) 참고).

한 사람이 관리하는 페이지 몇 개라면 보통은 이 점들이 이깁니다.

## OKF가 더하는 것

### 모든 페이지의 타입

`type`은 명세가 언제나 요구하는 유일한 키입니다 (OKF v0.3 §4.1). 명세는 값을 정해 두지 않으며, 소비자는 알 수 없는 타입도 받아들여야 합니다. 우리는 작은 어휘를 직접 정했고, 덕분에 도구는 결정 기록과 방법 안내 페이지를 읽지 않고도 구별합니다. [타입 어휘를 고정하세요](../frontmatter/fix-the-type-vocabulary.md)를 참고하세요.

### 모든 디렉터리의 인덱스

`index.md`는 디렉터리의 개념을 한 줄씩, 그 개념의 설명과 함께 나열합니다 (OKF v0.3 §8). 명세는 선택 사항으로 남겨 두지만 우리는 모든 페이지에 `title`과 `description`을 요구하며, 그래야 인덱스의 각 줄이 의미를 갖습니다 ([세 가지 키를 필수로 하기](../frontmatter/require-three-keys.md) 참고). 인덱스 하나를 읽으면 파일을 모두 열지 않고도 "이것에 대해 무엇이 있나?"에 답할 수 있습니다.

```markdown
# Runbooks

* [Restore the nightly backup](restore-nightly-backup.md) - Steps to restore yesterday's backup to a scratch database and check row counts before switching over.
* [Rotate the API signing key](rotate-signing-key.md) - How to issue a new signing key, run both keys for a day, and retire the old one.
```

### 기계가 검사할 수 있는 것

일반 Markdown에는 검사 도구가 지키게 할 규칙이 없습니다. 타입과 인덱스가 있으면 몇 가지가 생깁니다. 우리가 만든 검사 도구는 테스트 스위트와 변경이 반영되기 전에 돌아가며, 다음의 경우에 실패합니다.

- frontmatter가 없거나, `type`이 우리 어휘에 없는 새 페이지
- 어느 인덱스에서도 닿지 않는 페이지
- 아무것도 가리키지 않는 인덱스 링크

닿지 않는 페이지에 대해서는 문제만이 아니라 추가할 줄을 출력합니다.

```text
docs/runbooks/rotate-signing-key.md: not reachable from any index.
  Add to docs/runbooks/index.md:
  * [Rotate the API signing key](rotate-signing-key.md) - How to issue a new signing key, run both keys for a day, and retire the old one.
```

우리에게 가장 중요했던 차이가 이것입니다. 전에는 "새 페이지에는 요약이 필요하고 목록에 올라야 한다"가 기여 가이드의 한 문장이었습니다. 지금은 실패하는 테스트입니다. [모든 개념이 인덱스에서 닿도록 하기](../index-and-log/every-concept-reachable-from-an-index.md)를 참고하세요.

## 둘 사이의 이동은 점진적입니다

frontmatter가 없거나 `type`이 없는 `.md` 파일은 개념이 아닙니다. 소비자는 이를 건너뛰며, 적합성에도 영향을 주지 않습니다 (OKF v0.3 §3.2). 그래서 옮긴 페이지와 옮기지 않은 페이지가 한 번들에 함께 있을 수 있고, 디렉터리 하나씩 변환할 수 있습니다. [혼합 번들도 유효합니다](../adopt/mixed-bundles-are-valid.md)를 참고하세요. 우리는 페이지 약 360개를 일주일 안에 변환했고, 설명을 쓰려고 페이지를 하나하나 읽었습니다.

## 치르는 비용

- **페이지마다 인덱스 한 줄, 영원히.** 페이지를 추가하거나 삭제할 때마다 인덱스가 바뀝니다. 우리 인덱스 두 개는 약 220줄과 230줄까지 커졌고, 참조 카드 약 1,000장을 나열하는 하나는 약 1,000줄입니다. [인덱스는 커집니다](../index-and-log/indexes-grow.md)를 참고하세요.
- **돌리고 빠르게 유지해야 하는 검사 도구.** 페이지 약 1,700개에서 우리의 첫 검사 도구는 한 번 돌리는 데 4초가 넘게 걸렸고, 수백 번 호출되었습니다. [검사 도구를 빠르게 만들기](../checks/make-the-checker-fast.md)를 참고하세요.
- **가장자리에서 깨지는 것.** 줄 수를 세는 크기 검사는 frontmatter가 추가되자 한 번 실패했고, 위키로 보낸 페이지는 frontmatter를 텍스트로 보여 주었습니다. 둘 다 번들 주변의 도구를 고쳐야 했습니다.
- **검색이 이미 닿는 질문에서는 답의 정확도가 오르지 않았습니다.**

## 일반 Markdown에 머물 때

인덱스를 읽는 사람도, 검사 도구를 돌리는 사람도 없거나, 페이지가 적어서 디렉터리 목록만으로 무엇이 있는지 알 수 있다면 일반 Markdown에 머무세요. "모든 페이지가 목록에 올라 있고 요약이 있다" 같은 규칙을 기억이 아니라 테스트로 강제하고 싶다면 OKF로 옮기세요.

## 어떻게 알았나

우리가 겪었습니다. 페이지 약 360개를 옮긴 뒤로 모든 변경에 검사 도구를 돌렸습니다. 인덱스의 줄 수는 측정한 값입니다. 전후의 독자 소요 시간이나 찾는 비율은 측정하지 않았습니다.
