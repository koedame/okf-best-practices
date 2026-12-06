---
type: Pitfall
title: frontmatter만 바꾼 커밋은 오래된 페이지를 가립니다
description: 페이지의 마지막 커밋으로 날짜를 정하는 오래된 페이지 탐지기는 frontmatter를 추가한 커밋도 편집으로 취급하므로, 본문이 낡은 페이지가 후보에서 빠집니다. 페이지의 날짜는 본문을 바꾼 마지막 커밋으로 정하십시오.
tags: [frontmatter, staleness, migration]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/frontmatter-only-commits-hide-stale-pages.md
x-okfbp-source-sha256: "d36646638774895be03ff9a2e9fc549c6710eb7fedacae8e309dc5d0b67c1b5d"
---

# frontmatter만 바꾼 커밋은 오래된 페이지를 가립니다

페이지를 OKF로 옮긴다는 것은 모든 페이지에 frontmatter를 추가하는 커밋이 생긴다는 뜻입니다. git 기록으로 오래된 페이지를 탐지한다면, 그 커밋은 새로운 편집처럼 보여서 가장 봐야 할 페이지를 가립니다. 마이그레이션하기 전에 이를 예상하고 탐지기를 먼저 바꾸었습니다.

## 일어났을 일

우리는 git 기록을 읽는 오래된 페이지 탐지기를 씁니다. 이 탐지기는 페이지가 다루는 파일을 살펴보고, 그중 하나가 페이지의 마지막 편집 이후에 바뀌었다면 그 페이지를 검토 후보로 올립니다. "마지막 편집"은 그 페이지를 건드린 가장 최근의 커밋을 뜻했습니다.

마이그레이션 커밋은 모든 페이지를 건드리면서 frontmatter만 바꿉니다. 탐지기에게는 마이그레이션한 모든 페이지가 자신이 설명하는 코드보다 새로운 것이 되었을 것입니다. 본문이 몇 달째 낡은 페이지도 마이그레이션한 날 후보 목록에서 빠졌을 것이고, 목록은 우리가 가장 많은 파일을 바꾸고 있던 바로 그때 가장 빠르게 줄었을 것입니다.

![본문이 마지막으로 바뀐 때로 날짜를 정하면 마이그레이션 뒤에도 오래된 페이지가 목록에 남습니다.](frontmatter-only-commits-hide-stale-pages.svg)

## 우리가 한 일

어떤 페이지도 마이그레이션하기 전에, 무엇을 편집으로 셀지를 바꾸었습니다. 탐지기는 이제 본문, 곧 frontmatter 블록과 그 뒤의 빈 줄 이후의 모든 것을 바꾼 마지막 커밋으로 페이지의 날짜를 정합니다. frontmatter만 바꾸는 커밋은 무시합니다.

```python
def body(text):
    # drop the frontmatter block and the blank lines right after it
    if text.startswith("---\n"):
        end = text.index("\n---\n", 4) + len("\n---\n")
        text = text[end:].lstrip("\n")
    return text

def baseline(path):
    for commit in history(path):                 # newest first
        before = body(read(path, commit.parent))
        after = body(read(path, commit))
        if before != after:
            return commit                        # last commit that changed the body
    return first_commit(path)
```

누군가 확인하고 바꾸지 않기로 한 페이지의 기록에도 같은 규칙을 적용했습니다. 그 기록의 항목은 본문이 확인했을 때와 같은 동안 유효하므로, 확인한 페이지에 frontmatter를 추가해도 확인이 버려지지 않습니다. [확인했고 바뀌지 않은 것을 기록하기](../staleness/record-checked-and-unchanged.md)를 참고하십시오.

[명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)도 자기 타임스탬프에 같은 선을 긋습니다. `generated.at`은 콘텐츠의 마지막 의미 있는 변경을 나타내며, 공백, 서식, 링크 수리는 이를 갱신하지 않습니다(OKF v0.3 §5.2). 메타데이터만 바꾸는 커밋은 페이지가 말하는 내용에 대한 의미 있는 변경이 아닙니다.

## 드는 비용과, 적용되지 않는 경우

변경은 함수 하나와 그 테스트였습니다. 부작용은 의도한 것입니다. `description`이나 `status`를 고쳐 쓰는 커밋은 페이지를 검토한 것으로 치지 않습니다. 읽는 사람이 의지하는 본문이 바뀌지 않았기 때문입니다.

이는 버전 관리 기록으로 페이지의 날짜를 정할 때에만 적용됩니다. 명시적인 날짜(`stale_after`, OKF v0.3 §5.5)나 페이지가 설명하는 파일의 핑거프린트로 오래됨을 표시한다면, frontmatter 커밋은 아무것도 움직이지 않습니다. 더 넓은 접근 방식은 [기록으로 찾는 오래된 페이지](../staleness/staleness-from-history.md)에 있습니다.

같은 함정은 메타데이터를 한꺼번에 바꿀 때마다 돌아옵니다. 태그를 추가하거나, 확장 키의 이름을 바꾸거나, 따옴표를 정규화하는 경우입니다. 날짜를 정하는 방식을 한 번 고쳐 두면 이후의 메타데이터 일괄 변경은 모두 안전합니다.

## 근거

`anticipated`입니다. 마이그레이션을 시작하기 전에 변경했으므로, 전체 마이그레이션이 페이지를 얼마나 가렸을지는 보지 못했고 그 비용을 제시할 수 없습니다.

한 가지는 실제로 측정했습니다. 그 시점의 main 브랜치에서 예전 방식과 새 방식으로 날짜를 정한 결과를 비교했더니, 탐지기가 추적하는 페이지 약 150개 중 4개의 기준선이 더 오래된 커밋으로 되돌아갔습니다. 네 경우 모두 더 새로운 커밋이 규칙 파일 한 묶음에 메타데이터 키 하나를 추가한 것일 뿐이었습니다. 그러니 OKF 마이그레이션이 시작되기 전에도, 작은 규모이긴 하지만 메타데이터만 바꾼 커밋이 이미 날짜를 옮기고 있었습니다. 이 네 개가 후보 목록을 바꾸었을지는 확인하지 않았습니다. 수치는 메타데이터를 얼마나 자주 건드리는지, 한 번에 몇 개의 페이지를 마이그레이션하는지에 따라 달라집니다.
