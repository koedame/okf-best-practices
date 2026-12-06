---
type: Pitfall
title: frontmatter만 바꾼 커밋은 오래된 페이지를 가립니다
description: 오래된 페이지 탐지기가 페이지의 날짜를 마지막 커밋으로 정하면, frontmatter를 추가한 커밋도 편집으로 취급하므로 본문이 오래된 페이지가 후보에서 빠집니다. 페이지의 날짜는 본문을 바꾼 마지막 커밋으로 정하세요.
tags: [frontmatter, staleness, migration]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/frontmatter-only-commits-hide-stale-pages.md
x-okfbp-source-sha256: "d36646638774895be03ff9a2e9fc549c6710eb7fedacae8e309dc5d0b67c1b5d"
---

# frontmatter만 바꾼 커밋은 오래된 페이지를 가립니다

페이지를 OKF로 옮기면, 모든 페이지에 frontmatter를 추가하는 커밋이 생깁니다. git 기록으로 오래된 페이지를 탐지한다면, 이 커밋이 새 편집처럼 보여서 가장 먼저 봐야 할 페이지가 가려집니다. 마이그레이션하기 전에 이를 예상하고 탐지기를 먼저 바꾸었습니다.

## 일어났을 일

git 기록을 읽는 오래된 페이지 탐지기를 쓰고 있습니다. 이 탐지기는 페이지가 다루는 파일을 살펴보고, 그중 하나가 페이지의 마지막 편집 이후에 바뀌었다면 그 페이지를 검토 후보로 올립니다. "마지막 편집"은 그 페이지를 건드린 가장 최근의 커밋을 뜻했습니다.

마이그레이션 커밋은 모든 페이지를 건드리면서 frontmatter만 바꿉니다. 탐지기가 보기에는, 마이그레이션한 모든 페이지가 자신이 설명하는 코드보다 새로워졌을 것입니다. 본문이 몇 달째 오래된 상태인 페이지도 마이그레이션한 날 후보 목록에서 빠졌을 것이고, 목록은 바뀌는 파일이 가장 많던 바로 그 시기에 가장 빠르게 줄었을 것입니다.

![본문이 마지막으로 바뀐 때로 날짜를 정하면 마이그레이션 뒤에도 오래된 페이지가 목록에 남습니다.](frontmatter-only-commits-hide-stale-pages.svg)

## 대응

페이지를 하나도 마이그레이션하기 전에, 무엇을 편집으로 볼지 기준을 바꾸었습니다. 이제 탐지기는 본문을 바꾼 마지막 커밋으로 페이지의 날짜를 정합니다. 본문은 frontmatter 블록과 그 뒤의 빈 줄을 뺀 나머지 전부입니다. frontmatter만 바꾸는 커밋은 무시합니다.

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

누군가 확인한 뒤 바꾸지 않고 둔 페이지의 기록에도 같은 규칙을 적용했습니다. 이 기록의 각 항목은 본문이 확인했을 때와 같으면 계속 유효하므로, 확인을 마친 페이지에 frontmatter를 추가해도 확인 결과가 버려지지 않습니다. [확인했고 바뀌지 않은 것을 기록하기](../staleness/record-checked-and-unchanged.md)를 참고하세요.

[명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)도 자체 타임스탬프에 같은 기준을 둡니다. `generated.at`은 콘텐츠의 마지막 의미 있는 변경을 나타내며, 공백, 서식, 링크 수정으로는 갱신되지 않습니다(OKF v0.3 §5.2). 메타데이터만 바꾸는 커밋은 페이지의 내용을 의미 있게 바꾸지 않습니다.

## 비용과 해당하지 않는 경우

바꾼 것은 함수 하나와 그 테스트뿐이었습니다. 부작용은 의도한 것입니다. `description`이나 `status`를 고쳐 쓰는 커밋은 페이지를 검토한 것으로 치지 않습니다. 읽는 사람이 참고하는 본문은 바뀌지 않았기 때문입니다.

이 함정은 버전 관리 기록으로 페이지의 날짜를 정할 때만 해당합니다. 명시적인 날짜(`stale_after`, OKF v0.3 §5.5)나 페이지가 설명하는 파일의 핑거프린트로 오래된 페이지를 표시한다면, frontmatter 커밋이 있어도 달라지는 것이 없습니다. 전반적인 접근 방식은 [기록으로 찾는 오래된 페이지](../staleness/staleness-from-history.md)에서 설명합니다.

같은 함정은 메타데이터를 일괄 변경할 때마다 다시 나타납니다. 태그를 추가하거나, 확장 키의 이름을 바꾸거나, 따옴표를 정규화하는 경우입니다. 날짜를 정하는 방식을 한 번 고쳐 두면 이후의 메타데이터 일괄 변경은 모두 안전합니다.

## 근거

근거 수준은 `anticipated`(예측)입니다. 마이그레이션을 시작하기 전에 바꾸었으므로, 전체 마이그레이션이 페이지를 얼마나 가렸을지는 보지 못했고, 그 비용도 보여 줄 수 없습니다.

한 가지는 실제로 측정했습니다. 그 시점의 main 브랜치에서 예전 방식과 새 방식으로 날짜를 정한 결과를 비교했더니, 탐지기가 추적하는 페이지 약 150개 중 4개의 기준선이 더 오래된 커밋으로 되돌아갔습니다. 네 경우 모두, 더 새로운 커밋은 규칙 파일 한 묶음에 메타데이터 키 하나를 추가했을 뿐이었습니다. 즉 OKF 마이그레이션을 시작하기 전부터, 규모는 작지만 메타데이터만 바꾼 커밋이 이미 날짜를 바꾸고 있었습니다. 이 네 개가 후보 목록을 바꾸었을지는 확인하지 않았습니다. 수치는 메타데이터를 얼마나 자주 건드리는지, 한 번에 몇 개의 페이지를 마이그레이션하는지에 따라 달라집니다.
