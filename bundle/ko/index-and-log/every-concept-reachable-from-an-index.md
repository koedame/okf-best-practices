---
type: Practice
title: 모든 개념이 인덱스에서 도달 가능한지 검사하고, 빠진 줄을 출력하세요
description: 명세는 인덱스를 요구하지 않지만, 어떤 인덱스에도 링크되지 않은 페이지는 독자가 찾지 못합니다. 루트 인덱스에서 도달할 수 있는지를 검사로 확인하고, 추가할 줄과 그 줄을 넣을 인덱스 파일을 검사가 그대로 출력하게 하세요.
tags: [index, checks, agents]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/every-concept-reachable-from-an-index.md
x-okfbp-source-sha256: "b54ce4f729298812ab86c8fcb3755f90b3624d375c25a6ca00ef712765d5e5f9"
---

# 모든 개념이 인덱스에서 도달 가능한지 검사하고, 빠진 줄을 출력하세요

번들의 루트 `index.md`에서 읽기 시작한 독자에게는 인덱스가 링크한 페이지만 보입니다. "모든 개념이 루트 인덱스에서 도달 가능하다"를 검사로 만들었습니다. 도달할 수 없는 페이지가 있으면 검사가 빠진 줄을 출력하므로, 작성자는 줄을 새로 쓰지 않고 복사해 붙입니다.

## 명세가 맡겨 두는 부분

[명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)에서 인덱스는 선택 사항입니다. `index.md`는 번들의 어느 수준에든 둘 수 있고(MAY), 생산자가 생성해도 됩니다(OKF v0.3 §8). 소비자는 `index.md`가 없다는 이유로 번들을 거부해서는 안 되며(MUST NOT), 스스로 만들어도 됩니다(OKF v0.3 §8, §11). 따라서 도달 가능성은 적합성 규칙이 아닙니다. 독자인 사람과 에이전트가 인덱스에서 읽기 시작하기 때문에 직접 덧붙이는 규칙입니다.

## 있었던 일

페이지 가운데 상당수는 코딩 에이전트가 쓰거나 고칩니다. 반복해서 나온 실수는 작고 기계적이었습니다. 어떤 인덱스에도 줄이 없는 새 페이지, 정해 둔 타입 어휘에 없는 `type`, 엉뚱한 디렉터리를 기준으로 쓴 상대 경로였습니다. "페이지를 인덱스에 추가한다"는 규칙은 문서로 적어 두었습니다. 그러나 적어 둔 규칙을 필요한 순간에 읽는다는 보장은 없습니다. 인덱스 줄이 빠져도 눈에 보이는 문제가 생기지 않으므로, 누군가 그 페이지를 찾을 때까지 아무도 알아채지 못했습니다.

## 대응

검사 도구는 번들의 루트 `index.md`에서 출발해 인덱스 파일 속 링크를 따라가며 도달한 개념마다 표시합니다. 도달하지 못한 개념에 대해서는 페이지의 디렉터리에서 위로 올라가며 가장 가까운 `index.md`를 찾고, 그 파일에 추가할 줄을 출력합니다. 줄은 그 페이지의 `title`과 `description`으로 만들고, 명세가 인덱스 항목에 정한 형식을 따릅니다(OKF v0.3 §8).

```text
cards/retry-with-jitter.md: not reachable from index.md. Add this line to cards/index.md:
* [Retry with jitter](retry-with-jitter.md) - Spread retries with a random delay so that clients that failed together do not retry together.
```

의사 코드로는 다음과 같습니다.

```python
reached = follow_index_links(bundle / "index.md")    # root index, then each index it links to
for page in concepts(bundle):
    if page in reached:
        continue
    index = nearest_index(page)                       # first index.md walking up from the page
    target = relpath(page, index.parent)
    print(f"{page}: not reachable from index.md. Add this line to {index}:")
    print(f"* [{page.title}]({target}) - {page.description}")
```

큰 번들에서는 가장 가까운 인덱스가 중요합니다. 카드는 섹션 제목이 늘어선 루트 인덱스가 아니라 카드 인덱스에 속합니다. 들어갈 위치까지 출력하면, 작성자는 두 번째 판단을 하지 않아도 됩니다. 작성자에게 맡기면 틀리기 쉬운 판단입니다.

같은 검사는 실제로 겪은 다른 인덱스 문제도 실패로 처리합니다.

- 인덱스의 링크가 존재하지 않는 파일을 가리킴
- 루트 `index.md`가 없는 번들
- 명세가 생산자에게 포함하도록 권장하는(SHOULD) `okf_version`이 없는 루트 `index.md`(OKF v0.3 §8.1)
- 루트가 아닌 곳의 `index.md`에 frontmatter가 있음. 명세는 frontmatter를 루트용으로 남겨 둡니다(OKF v0.3 §8)

검사에 막힌 작성자가 볼 규칙은 검사와 같은 메시지와 해결 방법을 담은 표로 둡니다. 그러면 검사와 문서가 어긋나지 않습니다. [검사 도구가 추가할 줄을 정확히 출력하게 하기](../agents/let-the-checker-write-the-line.md)와 [형식은 문서에 적은 규칙이 아니라 검사로 강제하기](../checks/enforce-with-checks-not-prose.md)를 참고하세요.

## 비용과 적용하지 말아야 할 경우

새 페이지마다 인덱스 줄이 하나 늘고, 페이지를 지울 때마다 줄도 하나 지웁니다. 검사는 모든 번들의 모든 페이지를 읽으므로 파일이 수천 개가 되면 속도가 중요해집니다. [검사 도구는 생각보다 훨씬 자주 돌아가므로 빠르게 만들기](../checks/make-the-checker-fast.md)를 참고하세요. 출력되는 줄의 품질은 페이지의 `description`에 달려 있습니다. `description`을 필수로 두는 이유 가운데 하나입니다. [type만이 아니라 title과 description도 필수로 합니다](../frontmatter/require-three-keys.md)를 참고하세요.

명세가 허용하는 대로 frontmatter에서 인덱스를 생성한다면(OKF v0.3 §8) 모든 페이지가 구조상 도달 가능하므로 이 검사가 필요 없습니다. 이 경우에는 검사 대신 생성하세요.

## 근거

근거 수준은 `experienced`(경험)입니다. 에이전트가 페이지를 쓸 때 위의 실수가 되풀이되었고, 검사가 정확한 줄을 출력하게 된 뒤로는 그 줄을 복사해 붙이면 수정이 끝났습니다. 변경 전후로 각 실수가 몇 번 일어났는지는 집계하지 않았습니다.
