---
type: Pitfall
title: 링크는 의존성이 아닙니다
description: 페이지 사이의 모든 링크를 staleness 의존성으로 취급하자, 링크가 기준선의 약 14배에 달하는 경고를 더했고 재현율은 2.6%p 올랐을 뿐입니다. 링크는 읽기용으로 두고 의존성은 따로 선언하세요.
tags: [links, staleness, measurement]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/links-are-not-dependencies.md
x-okfbp-source-sha256: "61ef47f38be006bc258f36f6f6b5b7db556b94c34d668a650363e5f5e1b9787c"
---

# 링크는 의존성이 아닙니다

링크는 독자에게 다음에 어디로 갈지 알려 줍니다. 대상이 바뀌면 링크한 페이지가 오래된 것이 된다는 사실을 도구에 알려 주지는 않습니다. 링크가 staleness를 전파하게 했을 때 링크는 없을 때의 약 14배에 달하는 경고를 더했고, 새로 잡아낸 것은 거의 없었습니다.

## 무슨 일이 있었나

우리는 staleness 탐지기를 원했습니다. 페이지가 설명하는 파일이 바뀌면, 누군가 페이지를 고칠 때까지 그 페이지에 표시를 하는 탐지기입니다. 약 5개월 치 이력(커밋 약 2,200개, 페이지 약 220개)을 두 가지 조건으로 다시 돌려 시험했습니다.

- **링크 무시.** 페이지는 본문에 실제 경로가 나오는 리포지토리 파일(스크립트, 설정 등)에만 의존합니다. 다른 페이지는 포함하지 않습니다.
- **링크를 의존성으로 취급.** 위와 같되, 다른 페이지를 언급한 곳을 모두 링크로 바꾸고, 링크를 따라 의존성을 전이적으로 추적합니다. 페이지 A가 페이지 B를 링크하고 B 아래의 파일이 바뀌면 A에도 표시합니다.

경고 하나는 하나의 구간입니다. 의존 대상이 바뀐 커밋부터 페이지가 다시 수정될 때까지입니다. 정답(ground truth)은 의존 대상이 바뀐 뒤 14일 안에 별도의 커밋으로 페이지가 수정되었고, 그 커밋에서 삭제된 줄이 그 의존 대상을 가리키는 약 1,400쌍이었습니다.

![링크를 따라가자 기준선의 약 14배에 달하는 경고가 늘었고 재현율은 54.2%에서 56.8%로 올랐을 뿐입니다.](links-are-not-dependencies.svg)

| | 링크 무시 | 링크를 의존성으로 취급 |
|---|---|---|
| 재현율(의존 대상이 바뀐 쌍 가운데 표시된 비율) | 54.2% | 56.8% |
| 발생한 경고 | 약 1,900 | 약 1,900 + 약 26,000 |

늘어난 경고는 허브 페이지를 거쳐 들어왔습니다. 많은 페이지가 링크하는 소수의 페이지(개요 페이지와 널리 쓰이는 방법 가이드)가 자주 바뀌었고, 그 페이지를 링크한 모든 페이지가 변경마다 경고를 물려받았습니다.

기준선도 조용하지 않았습니다. 기준선 경고 가운데 40개를 무작위로 뽑아 읽어 보니 4개(10%)가 잘못되었거나 불완전해진 텍스트를 가리키고 있었습니다. 여기에 14를 곱하면 쓸모 있는 경고가 묻혔을 것입니다.

## 우리가 한 일

링크는 독자를 위해 남겨 두고, 의존성은 별도의 위치에 선언했습니다.

명세가 이를 위한 여지를 줍니다. 링크는 "asserts an untyped, directed relationship"(타입이 없고 방향이 있는 관계를 나타냅니다)입니다([OKF v0.3 §2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). 한 페이지가 다른 페이지를 가리킨다는 뜻이지 이유는 말하지 않습니다. 번들 그래프는 링크와 경로 필드의 합이며(OKF v0.3 §6.4), `sources`가 그 경로 필드의 하나입니다(OKF v0.3 §5.1, §6.2). 페이지가 파일의 내용을 다시 서술할 때 `sources`를 씁니다.

```yaml
---
type: Design Record
title: Job runner limits
description: How many jobs each runner takes, and where that number is set.
sources:
  - id: runner-config
    resource: https://git.example.com/acme/ops/blob/main/config/runner.yaml
---

The runner takes four jobs at a time. See [How jobs are queued](../concepts/job-queue.md) for the order.
```

`job-queue.md`로 가는 링크는 링크로 남습니다. 이 페이지를 오래된 것으로 만들 수 있는 것은 `runner.yaml`뿐입니다. 번들 밖의 출처는 전체 URL로 씁니다. 번들 루트 밖으로 해석되는 값은 외부이며, 소비자는 그것을 로컬 파일로 읽어서는 안 됩니다(OKF v0.3 §6).

탐지기도 같은 구분을 따릅니다.

```text
for page in bundle:
    deps = declared_sources(page) or file_paths_in_body(page)
    # pages reached by links are not added to deps
    base = last_commit_that_edited(page)
    for dep in deps:
        if changed_since(dep, base):
            warn(page, dep)
```

한 문서가 다른 문서에 정말로 의존할 때는, 우리의 추적성 도구가 그 관계를 본문 링크가 아니라 확장 키 안의 타입이 있는 링크로 기록합니다. [관계는 다운스트림에서 업스트림으로 한 번만 쓰고, 반대 방향은 계산하세요](write-links-in-one-direction.md)를 참고하세요.

## 비용과 하지 말아야 할 때

- 링크가 더해 주었을 재현율 2.6%p를 포기합니다.
- 누군가 `sources`를 써야 하고, 아니면 탐지기가 본문에서 파일 경로를 읽어야 합니다. 디렉터리 없이 파일 이름만(`runner.yaml`) 언급한 경로는 놓쳤습니다. 우리가 다시 돌린 이력에서는 약 120쌍이었습니다.
- 페이지가 링크한 페이지의 내용을 다시 서술하는 짧은 요약이라면, 대상의 변경이 정말로 그 페이지를 무효로 만들 수 있습니다. 번들 전체에 링크 전파를 켜지 말고, 그런 소수의 의존성을 명시적으로 선언하세요.

## 근거

`measured`이며, 우리 자신의 이력에서 한 번 측정했습니다. 약 5개월간 커밋 약 2,200개, 페이지 약 220개를 한 번 다시 돌려 약 1,400쌍의 정답과 대조한 결과입니다. 당시 페이지는 OKF v0.2를 따르고 있었습니다. 10%라는 정밀도는 경고 40개의 표본을 읽어서 나온 값입니다.

배수는 허브 페이지가 얼마나 많고 얼마나 자주 바뀌는지에 따라 달라집니다. 허브가 없는 번들에서는 증가가 훨씬 작을 수 있습니다. 방향은 유지될 것으로 봅니다. 타입 없는 링크를 거쳐 전이적으로 전파하면 실제로 맞는 경고가 늘어나는 것보다 경고가 더 빨리 늘어납니다.
