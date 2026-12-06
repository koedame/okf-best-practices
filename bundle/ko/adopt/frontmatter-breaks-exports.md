---
type: Pitfall
title: frontmatter는 페이지를 일반 텍스트로 읽는 도구를 깨뜨립니다
description: OKF frontmatter를 추가한 뒤, 위키 내보내기에 frontmatter가 보이는 텍스트로 나타났고, 다시 읽어 확인하는 검사가 엉뚱한 내용을 비교했고, 줄 수 제한이 실패했습니다. 마이그레이션하기 전에 Markdown을 보내거나, 세거나, 해시하는 도구를 모두 목록으로 만들어 그곳에서 frontmatter를 떼어 내거나 건너뛰십시오.
tags: [adoption, frontmatter, exports]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/frontmatter-breaks-exports.md
x-okfbp-source-sha256: "70bac6ebd4baebafc6ce9414303978c8b6edaa12b6d19b42c03742968c4ed8f2"
---

# frontmatter는 페이지를 일반 텍스트로 읽는 도구를 깨뜨립니다

OKF frontmatter를 추가하면 모든 파일의 첫 줄들이 바뀝니다. 파일을 일반 텍스트로 보내거나, 세거나, 해시하는 도구는 이제 그 줄들까지 보게 됩니다. 마이그레이션하기 전에 그런 도구를 찾아서, 각각이 frontmatter를 떼어 내거나 건너뛰게 하십시오.

## 있었던 일

마이그레이션한 주에 문제 세 가지가 나왔고, 모두 OKF와는 관계없는 도구에서였습니다.

**위키 내보내기에 frontmatter가 보였습니다.** 일부 페이지는 Markdown 파일을 그대로 보내는 스크립트로 위키에도 게시되었습니다. `type`, `title`, `description`을 추가하자 위키 페이지가 가로줄로 시작하고, 이어서 frontmatter 줄들이 보이는 텍스트로 나타났습니다. 시작 부분의 `---`가 가로줄로 렌더링된 것입니다. 이 스크립트는 업로드를 확인하려고 보낸 뒤 페이지를 다시 읽기도 하는데, 그 검사가 이제 위키를 frontmatter가 있는 파일과 비교하고 있었으므로 엉뚱한 것을 검사하고 있었습니다.

**크기 제한이 frontmatter까지 셌습니다.** 한 검사는 진입 페이지 하나를 최대 줄 수 아래로 유지했습니다. 본문은 바뀌지 않았는데도 새 frontmatter 때문에 페이지가 제한을 넘었습니다.

**해시된 입력이 바뀌었습니다.** 벤치마크 작업 텍스트 한 벌이 파일 바이트의 해시로 고정되어 있어, 벤치마크의 한 버전은 늘 똑같은 입력을 썼습니다. frontmatter를 추가하면 새 해시가 생겨, 아무도 벤치마크를 바꾸기로 결정하지 않았는데 입력이 달라졌을 것입니다. 이는 마이그레이션 중에 드러났고, 그 파일들은 frontmatter 없이 두었습니다. [제외에는 이유가 필요합니다](exclusions-need-reasons.md)를 참고하십시오.

## 우리가 한 일

**보내기 전에 떼어 냅니다.** Markdown을 다른 곳으로 보내는 모든 스크립트는 먼저 frontmatter를 제거합니다. 명세는 frontmatter의 위치를 정확히 정의합니다. 파일의 첫 줄이 정확히 `---`이고, frontmatter는 정확히 `---`인 다음 줄에서 끝납니다([OKF v0.3 §4](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). 덕분에 떼어 내는 일은 추측이 아니라 작고 정확한 함수가 됩니다.

```
def without_frontmatter(text):
    lines = text.split("\n")
    if not lines or lines[0] != "---":
        return text                     # no frontmatter
    for i in range(1, len(lines)):
        if lines[i] == "---":
            body = lines[i + 1:]
            while body and body[0] == "":
                body = body[1:]         # drop blank lines after the block
            return "\n".join(body)
    return text                         # unclosed block: leave the file alone
```

다시 읽어 확인하는 검사는 위키를, 보낸 것과 같은 텍스트인 frontmatter를 뗀 텍스트와 비교합니다.

**본문을 셉니다.** 페이지의 크기 제한은 frontmatter 뒤의 줄을 셉니다. 제한은 읽을 수 있는 부분을 짧게 유지하려고 있는 것이며, frontmatter는 읽는 사람이 읽는 내용이 아닙니다.

**해시된 입력은 제외합니다.** 바이트가 고정된 파일은 frontmatter 없이 두고, 이유와 함께 제외 표에 올립니다.

## 드는 비용과 피하는 방법

기존 페이지에 frontmatter를 추가하기 전에, 그 페이지를 텍스트로 읽는 도구를 모두 찾으십시오. 우리 경우에는 세 그룹으로 나뉘었습니다.

| 도구가... | 위험 | 해결 |
|---|---|---|
| 파일을 어딘가로 보낸다(위키, 채팅, frontmatter를 지원하지 않는 사이트 생성기) | frontmatter가 텍스트로 보입니다 | 보내기 전에 뗍니다 |
| 줄, 바이트, 단어를 센다 | 본문은 그대로인데 제한이 실패합니다 | 본문을 셉니다 |
| 바이트를 해시해 버전을 고정한다 | 요청하지 않은 새 버전이 나타납니다 | 파일을 제외하거나, 본문을 해시합니다 |

보내는 쪽마다 단계가 하나 더 필요하고, 나중에 누군가 새로 만드는 보내는 쪽도 이 단계가 필요합니다. 떼어 내는 함수를 한곳에 두고 모든 보내는 쪽이 그것을 호출하게 하면 이 해결책을 잊는 일이 없습니다.

페이지가 리포지토리를 떠나지 않고 아무것도 그것을 세거나 해시하지 않는다면 이 문제는 만나지 않습니다. 위키에 게시하는 데에는 위키 안에서만 해석되는 링크처럼 다른 함정도 있습니다. [OKF와 위키](../compare/okf-and-a-wiki.md)를 참고하십시오.

## 근거

`experienced`입니다. 이 문제들은 모두 페이지 수백 개를 한 번 마이그레이션하는 동안 일어났거나, 피해가 생기기 전에 발견되었습니다. 영향받는 도구를 미리 찾아보지는 않았고, 도구가 실패했을 때나 누군가 위험을 알아챘을 때 찾았습니다.
