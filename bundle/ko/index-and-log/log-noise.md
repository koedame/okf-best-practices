---
type: Pitfall
title: 로그의 다섯 줄 중 한 줄은 바뀐 것이 없다고 말했습니다
description: 구조 로그의 약 다섯 줄 중 한 줄은 내용 변화 없이 페이지의 핑거프린트만 갱신했다는 기록이었고, 같은 몇 개 페이지가 계속 되풀이해서 나왔습니다. 별개로, 첫 날짜 제목 위에 17줄이 있었는데 형식 검사가 그곳을 보지 않았습니다.
tags: [log, fingerprints, checks]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/log-noise.md
x-okfbp-source-sha256: "e832136097cb055242b4f912e20ea8f9f65a424d8da22c3afdfc1a9b925f371d"
---

# 로그의 다섯 줄 중 한 줄은 바뀐 것이 없다고 말했습니다

로그는 줄마다 무언가 바뀌었다고 말할 때 쓸모가 있습니다. 우리 로그에서는 약 다섯 줄 중 한 줄이 페이지의 내용이 바뀌지 않은 채 다시 확인되었다고만 적고 있었습니다. 실제 변경도 그대로 있었지만, 독자는 노이즈를 건너뛰어야 변경을 찾을 수 있었습니다.

## 무슨 일이 있었나

우리의 설계 페이지에는 그 페이지가 설명하는 설정 파일의 핑거프린트가 들어 있습니다. 설정 파일이 바뀌면 핑거프린트가 더는 맞지 않아 테스트가 실패하고, 누군가 페이지를 다시 읽고 핑거프린트를 갱신할 때까지 실패가 이어집니다. 페이지가 설명 대상과 소리 없이 어긋나지 않게 하려는 것이 이 설계의 목적입니다.

핑거프린트는 원본 파일 전체를 대상으로 했으므로, 주석 수정이나 페이지의 내용에 영향이 없는 한 줄 추가를 포함해 어떤 변경이든 테스트를 실패시켰습니다. 이 결정을 내릴 때 우리는 이를 예상했고, 페이지를 다시 읽는 일은 작은 비용이라고 판단했습니다. 그러나 이 결정은 로그를 고려하지 않았습니다. 우리 규칙에서는 갱신 하나하나가 구조 변경이어서, 갱신마다 로그 줄이 생겼습니다.

세어 보니 로그의 약 270줄 가운데 약 55줄(21%)이 내용 변화 없이 핑거프린트를 갱신했거나 소스 해시를 맞췄다고만 적고 있었습니다. 그 줄들에는 같은 몇 개 페이지가 계속 되풀이해서 나왔습니다.

![로그의 다섯 줄 중 약 한 줄이 내용 변화가 없다고 기록했습니다.](log-noise.svg)

노이즈가 된 줄은 다음과 같았습니다.

```markdown
* **Update** Refreshed the fingerprint of the session page; content unchanged.
* **Update** Refreshed the fingerprint of the session page after a comment-only change to its config file.
```

## 같은 파일의 두 번째 문제

로그를 꼼꼼히 읽다가 첫 날짜 제목 위에 17줄이 있는 것을 발견했습니다. 그 가운데 일부는 바로 아래 첫 제목보다 나중 날짜의 변경을 설명하고 있었습니다. [명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)는 날짜 제목을 요구하며(OKF v0.3 §9), 제목 바깥에 있는 항목에는 독자가 믿을 수 있는 날짜가 없습니다.

우리의 형식 검사는 이 파일을 통과시켰습니다. 검사는 제목이 날짜인지, 최신순인지를 확인하지만 첫 제목 앞의 줄은 보지 않습니다.

## 우리가 한 일과 아직 남은 일

다시 읽는 일은 필수로 유지했습니다. 페이지를 읽지 않고 갱신해 버리면 핑거프린트가 무의미해집니다. 이후 설계 페이지를 다른 도구와 공유하는 단일 핑거프린트 메커니즘으로 옮겼습니다. [핑거프린트 방식 두 개가 같은 일을 하게 되었습니다](../staleness/one-fingerprint-mechanism.md)를 참고하세요. 내용 변화가 없는 갱신을 로그에 적는 관행은 그대로 남았습니다. 이 함정은 해결되지 않았습니다.

이를 해결할 방법은 두 가지입니다. 아직 어느 쪽도 적용하지 않았으므로 검증되지 않은 방법으로 보세요.

- 원본 바이트 대신 정규화한 내용의 핑거프린트를 사용해, 주석만 바뀐 경우에는 테스트가 실패하지 않게 합니다. [원본 파일이 아니라 정규화한 내용의 핑거프린트를 만드세요](../extensions/fingerprint-normalized-content.md)를 참고하세요.
- 내용이 바뀌지 않은 갱신은 로그에 적지 않습니다. 페이지를 확인했다는 사실은 핑거프린트가 이미 기록하고 있으므로, 로그는 의미가 바뀐 경우를 위해 남겨 둘 수 있습니다.

두 번째 문제에 대해서는, 검사가 첫 제목 위의 비어 있지 않은 줄을 모두 거부하고 그 줄이 있어야 할 곳을 알려 주어야 합니다.

```python
lines = log_path.read_text().splitlines()
first = next((i for i, line in enumerate(lines) if line.startswith("## ")), len(lines))
stray = [line for line in lines[:first] if line.strip()]
if stray:
    print(f"{log_path}: {len(stray)} lines above the first date heading. "
          f"Move each under a '## YYYY-MM-DD' heading for the day it happened (OKF v0.3 §9)")
```

```text
design/log.md: 17 lines above the first date heading. Move each under a '## YYYY-MM-DD' heading for the day it happened (OKF v0.3 §9)
```

## 주의해야 할 때

기계적인 사건마다 로그 줄을 강제하는 규칙은 그 사건으로 로그를 가득 채웁니다. 핑거프린트와 로그를 함께 쓴다면, 어떤 사건을 의미의 변경으로 칠지 미리 정하세요. "사소한 변경"이라는 표시는 실제 변경에 붙으면 그 나름의 위험이 있습니다. [실제 변경에 붙은 사소한 변경 스탬프는 하류 전체에서 그 변경을 가립니다](../trust/trivial-stamps-hide-real-changes.md)를 참고하세요.

## 근거

이 항목은 `experienced` 단계입니다. 내용이 바뀌지 않은 갱신에 쓴 문구로 로그를 검색해 줄 수를 한 번 세었고, 파일 맨 위를 눈으로 읽어 첫 제목 위의 줄을 찾았습니다. 로그 하나, 팀 하나, 집계 한 번입니다. 집계는 우리가 항목을 어떻게 썼는지에 달려 있으므로 일부는 놓치거나 잘못 셌을 수 있습니다.
