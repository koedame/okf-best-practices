---
type: Pitfall
title: frontmatter는 페이지를 일반 텍스트로 읽는 도구를 깨뜨립니다
description: OKF frontmatter를 추가하자 위키로 내보낸 페이지에 frontmatter가 그대로 보였고, 업로드 후 다시 읽어 확인하는 검사가 엉뚱한 내용을 비교했으며, 줄 수 제한 검사가 실패했습니다. 마이그레이션하기 전에 Markdown을 다른 곳으로 보내거나 분량을 세거나 해시하는 도구를 모두 목록으로 만들고, 그 도구에서 frontmatter를 떼어 내거나 건너뛰게 하세요.
tags: [adoption, frontmatter, exports]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/frontmatter-breaks-exports.md
x-okfbp-source-sha256: "70bac6ebd4baebafc6ce9414303978c8b6edaa12b6d19b42c03742968c4ed8f2"
---

# frontmatter는 페이지를 일반 텍스트로 읽는 도구를 깨뜨립니다

OKF frontmatter를 추가하면 모든 파일의 앞부분 몇 줄이 바뀝니다. 파일을 일반 텍스트로 다루어 보내거나 분량을 세거나 해시하는 도구는, 이제 그 줄까지 읽게 됩니다. 마이그레이션하기 전에 그런 도구를 찾아서, 도구마다 frontmatter를 떼어 내거나 건너뛰게 하세요.

## 있었던 일

마이그레이션한 주에 문제가 세 가지 생겼는데, 모두 OKF와는 관계없는 도구에서 일어났습니다.

**위키로 내보낸 페이지에 frontmatter가 보였습니다**. 일부 페이지는 Markdown 파일을 그대로 보내는 스크립트로 위키에도 게시되었습니다. `type`, `title`, `description`을 추가하자 위키 페이지 맨 위에 가로줄이 생기고, 그 아래에 frontmatter 줄이 본문처럼 그대로 보였습니다. 시작 부분의 `---`가 가로줄로 렌더링된 것입니다. 이 스크립트는 업로드를 확인하려고 페이지를 보낸 뒤 다시 읽어 오기도 했습니다. 그런데 이 검사가 위키의 내용을 frontmatter가 있는 파일과 비교하게 되어, 엉뚱한 것을 검사하고 있었습니다.

**크기 제한 검사가 frontmatter까지 줄 수에 넣었습니다**. 진입 페이지 하나가 최대 줄 수를 넘지 않는지 확인하는 검사가 있었습니다. 본문은 바뀌지 않았는데도 새 frontmatter 때문에 페이지가 제한을 넘었습니다.

**해시로 고정한 입력이 바뀌었습니다**. 벤치마크용 작업 텍스트 한 벌은 파일 바이트의 해시로 고정되어 있었습니다. 그래서 벤치마크의 같은 버전은 언제나 똑같은 입력을 썼습니다. frontmatter를 추가했다면 해시가 새로 생겨, 벤치마크를 바꾸자고 정한 사람이 없는데도 입력이 달라졌을 것입니다. 이 문제는 마이그레이션 중에 드러났고, 해당 파일은 frontmatter 없이 두었습니다. [제외에는 이유가 필요합니다](exclusions-need-reasons.md)를 참고하세요.

## 대응

**보내기 전에 떼어 냅니다**. Markdown을 다른 곳으로 보내는 모든 스크립트는 먼저 frontmatter를 제거합니다. 명세는 frontmatter의 위치를 정확히 정의합니다. 파일의 첫 줄이 정확히 `---`이고, frontmatter는 그다음에 나오는 정확히 `---`인 줄에서 끝납니다([OKF v0.3 §4](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). 덕분에 frontmatter를 떼어 내는 일을 추측에 맡기지 않고, 작고 정확한 함수로 처리할 수 있습니다.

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

다시 읽어 확인하는 검사는 위키의 내용을 frontmatter를 뗀 텍스트, 즉 실제로 보낸 텍스트와 비교합니다.

**본문을 셉니다**. 페이지의 크기 제한은 frontmatter 뒤의 줄을 셉니다. 제한을 두는 목적은 사람이 읽는 부분을 짧게 유지하는 것이고, frontmatter는 독자가 읽는 부분이 아닙니다.

**해시된 입력은 제외합니다**. 바이트가 고정된 파일은 frontmatter 없이 두고, 이유와 함께 제외 표에 올립니다.

## 비용과 피하는 방법

기존 페이지에 frontmatter를 추가하기 전에, 그 페이지를 텍스트로 읽는 도구를 모두 찾으세요. 이 사례에서는 세 그룹으로 나뉘었습니다.

| 도구가... | 위험 | 해결 |
|---|---|---|
| 파일을 어딘가로 보낸다(위키, 채팅, frontmatter를 지원하지 않는 사이트 생성기) | frontmatter가 텍스트로 보입니다 | 보내기 전에 뗍니다 |
| 줄, 바이트, 단어를 센다 | 본문은 그대로인데 제한이 실패합니다 | 본문을 셉니다 |
| 바이트를 해시해 버전을 고정한다 | 아무도 요청하지 않은 새 버전이 생깁니다 | 파일을 제외하거나, 본문을 해시합니다 |

보내는 도구마다 단계가 하나 더 필요하고, 나중에 누군가 새로 만드는 도구에도 같은 단계가 필요합니다. 떼어 내는 함수를 공용 위치 한곳에 두고 보내는 도구가 모두 이 함수를 호출하게 하면, 이 단계를 빠뜨리지 않습니다.

페이지를 리포지토리 밖으로 내보내지 않고, 분량을 세거나 해시하는 도구도 없다면 이 문제는 생기지 않습니다. 위키에 게시할 때는 위키 안에서만 연결되는 링크 같은 다른 함정도 있습니다. [OKF와 위키](../compare/okf-and-a-wiki.md)를 참고하세요.

## 근거

근거 수준은 `experienced`(경험)입니다. 페이지 수백 개를 한 번 마이그레이션하는 동안, 이 문제들은 모두 실제로 일어났거나 피해가 생기기 전에 발견되었습니다. 영향받는 도구를 미리 찾아보지는 않았고, 도구가 실패하거나 누군가 위험을 알아챘을 때 발견했습니다.
