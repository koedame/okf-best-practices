---
type: Pitfall
title: 로그 다섯 줄 중 한 줄은 바뀐 것이 없다는 기록이었습니다
description: 구조 로그의 약 다섯 줄 중 한 줄은 내용 변화 없이 페이지의 핑거프린트만 갱신했다는 기록이었고, 같은 몇몇 페이지가 거듭 나왔습니다. 이와 별개로, 첫 날짜 제목 위에 17줄이 있었지만 형식 검사는 그 부분을 확인하지 않았습니다.
tags: [log, fingerprints, checks]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/log-noise.md
x-okfbp-source-sha256: "e832136097cb055242b4f912e20ea8f9f65a424d8da22c3afdfc1a9b925f371d"
---

# 로그 다섯 줄 중 한 줄은 바뀐 것이 없다는 기록이었습니다

로그는 각 줄이 무엇이 바뀌었는지 알려 줄 때 쓸모가 있습니다. 그런데 로그의 약 다섯 줄 중 한 줄은, 내용이 바뀌지 않은 페이지를 다시 확인했다는 기록일 뿐이었습니다. 실제 변경도 빠짐없이 적혀 있었지만, 독자는 노이즈를 건너뛰며 찾아야 했습니다.

## 있었던 일

설계 페이지에는 그 페이지가 설명하는 설정 파일의 핑거프린트가 들어 있습니다. 설정 파일이 바뀌면 핑거프린트가 더는 맞지 않아 테스트가 실패하고, 누군가 페이지를 다시 읽고 핑거프린트를 갱신할 때까지 실패가 이어집니다. 페이지가 설명하는 대상과 모르는 사이에 어긋나는 일을 막으려는 설계입니다.

핑거프린트는 원본 파일 전체로 계산했으므로, 주석 수정이나 페이지 내용과 관계없는 한 줄 추가까지 포함해 어떤 변경이든 테스트가 실패했습니다. 이 결정을 내릴 때 이미 예상한 일이었고, 페이지를 다시 읽는 비용은 작다고 판단했습니다. 그러나 로그는 고려하지 않았습니다. 정해 둔 규칙상 갱신 하나하나가 구조 변경이었으므로, 갱신할 때마다 로그 줄이 생겼습니다.

집계해 보니 로그 약 270줄 가운데 약 55줄(21%)은 내용 변화 없이 핑거프린트를 갱신했거나 소스 해시를 맞췄다는 기록뿐이었습니다. 그 줄들에는 같은 몇몇 페이지가 거듭 나왔습니다.

![로그 다섯 줄 중 약 한 줄은 내용 변화가 없다는 기록이었습니다.](log-noise.svg)

노이즈가 된 줄은 다음과 같았습니다.

```markdown
* **Update** Refreshed the fingerprint of the session page; content unchanged.
* **Update** Refreshed the fingerprint of the session page after a comment-only change to its config file.
```

## 같은 파일의 두 번째 문제

로그를 꼼꼼히 읽다가 첫 날짜 제목 위에 17줄이 있는 것을 발견했습니다. 그 가운데 일부는 바로 아래 첫 제목보다 나중 날짜의 변경을 설명하고 있었습니다. [명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)는 날짜 제목을 요구하며(OKF v0.3 §9), 제목 아래에 있지 않은 항목은 독자가 날짜를 믿을 수 없습니다.

형식 검사는 이 파일을 통과시켰습니다. 제목이 날짜인지, 최신순인지는 확인하지만 첫 제목 앞의 줄은 보지 않기 때문입니다.

## 대응과 아직 남은 일

다시 읽는 일은 필수로 유지했습니다. 페이지를 읽지 않고 갱신해 버리면 핑거프린트가 무의미해집니다. 이후 설계 페이지는 다른 도구와 함께 쓰는 하나의 핑거프린트 방식으로 옮겼습니다. [핑거프린트 방식 두 개가 같은 일을 하게 되었습니다](../staleness/one-fingerprint-mechanism.md)를 참고하세요. 내용 변화가 없는 갱신을 로그에 적는 관행은 그대로이므로, 이 함정은 아직 해결되지 않았습니다.

이를 해결할 방법은 두 가지입니다. 아직 어느 쪽도 적용하지 않았으므로 검증되지 않은 방법으로 보세요.

- 원본 바이트 대신 정규화한 내용의 핑거프린트를 사용해, 주석만 바뀐 경우에는 테스트가 실패하지 않게 합니다. [원본 파일이 아니라 정규화한 내용의 핑거프린트를 만드세요](../extensions/fingerprint-normalized-content.md)를 참고하세요.
- 내용이 바뀌지 않은 갱신은 로그에 적지 않습니다. 페이지를 확인했다는 사실은 핑거프린트에 이미 남으므로, 로그에는 의미가 바뀐 변경만 적으면 됩니다.

두 번째 문제는 검사로 막아야 합니다. 첫 제목 위에 비어 있지 않은 줄이 있으면 모두 거부하고, 그 줄을 어디로 옮길지 알려 주어야 합니다.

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

기계적으로 일어나는 일마다 로그 줄을 강제하면, 로그는 그런 줄로 가득 찹니다. 핑거프린트와 로그를 함께 쓴다면, 어떤 일을 의미가 바뀐 변경으로 볼지 미리 정하세요. "사소한 변경"이라는 표시를 실제 변경에 붙이면 또 다른 위험이 생깁니다. [실제 변경에 사소한 변경 스탬프를 찍으면 다운스트림 어디에도 그 변경이 드러나지 않습니다](../trust/trivial-stamps-hide-real-changes.md)를 참고하세요.

## 근거

근거 수준은 `experienced`(경험)입니다. 내용이 바뀌지 않은 갱신에 쓴 문구로 로그를 검색해 줄 수를 한 번 집계했고, 파일 맨 위를 눈으로 읽어 첫 제목 위의 줄을 찾았습니다. 로그 하나와 팀 하나를 대상으로 한 번 집계한 결과입니다. 집계 결과는 항목에 쓴 문구에 따라 달라지므로, 몇 줄은 빠졌거나 잘못 집계되었을 수 있습니다.
