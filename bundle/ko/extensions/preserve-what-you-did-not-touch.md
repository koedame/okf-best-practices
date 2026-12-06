---
type: Practice
title: 건드리지 않은 바이트는 모두 그대로 두고, 실제 번들로 증명하세요
description: frontmatter를 다시 쓰는 도구는 바꾸려는 줄만 바꾸고 나머지는 바이트 단위로 그대로 두어야 합니다. 문서 약 450개로 이루어진 실제 번들 네 개에서 모든 키를 왕복시켰더니, 우리의 테스트 픽스처가 놓친 결함 세 가지가 나왔습니다.
tags: [extensions, frontmatter, tools, testing]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /extensions/preserve-what-you-did-not-touch.md
x-okfbp-source-sha256: "fa933703a549289126d40364241e7195a85120b5de167e9110615bf814a6b1e7"
---

# 건드리지 않은 바이트는 모두 그대로 두고, 실제 번들로 증명하세요

도구가 페이지에 쓸 때, 바꾸려던 것이 아닌 모든 줄은 바이트 단위로 똑같이 나와야 합니다. 다른 키, 키의 순서, 따옴표, 주석, 줄바꿈, 본문이 그렇습니다. 직접 만든 픽스처만이 아니라 사람이 쓴 실제 번들에서 이를 시험하세요. 우리 도구는 픽스처를 통과했는데도 결함이 세 가지 있었습니다.

## 왜 중요한가

명세가 이를 요구합니다. 기존 파일을 바꾸는 생산자는 바꾸지 않은 값을 다시 서식화해서는 안 되고(SHOULD NOT), 모르는 키를 유지해야 합니다(MUST)([OKF v0.3 §4, §4.1](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). `index.md`를 다시 생성하는 생산자는 그 frontmatter를 유지해야 합니다(MUST)(§8.1).

검토에도 중요합니다. 해시 하나를 기록하는 도구가 키 스무 개의 순서까지 바꾸면 diff가 중요했던 단 하나의 변경을 가리고, 검토자는 도구가 만든 diff를 읽지 않는 버릇이 들게 됩니다.

## 우리가 한 일

우리 추적성 도구는 YAML을 불러와 다시 덤프하는 대신 frontmatter를 줄 단위로 편집합니다. 파싱한 매핑을 덤프하면 주석, 따옴표 스타일, 키 순서, 플로 스타일 목록이 사라지므로 아무도 건드리지 않은 줄까지 다시 쓰게 됩니다.

시험하기 위해 실제 번들 네 개를 가져왔습니다. 도구 자체의 문서와 다른 프로젝트 세 곳의 문서 번들로, 모두 합해 문서가 약 450개입니다. 모든 문서의 모든 키에 대해, 테스트는 새 값을 쓰고 결과를 원본과 비교합니다.

```text
for each document D in the bundle:
    original = read_bytes(D)
    for each key K in frontmatter(D):
        written = tool.set(D, K, new_value_for(K))
        assert parse(written)[K] == new_value_for(K)
        assert lines_outside(K, written) == lines_outside(K, original)
        assert body(written) == body(original)
    repeat the whole loop on a copy of D with CRLF line endings
```

CRLF 사본에서도 같은 발견 사항과 같은 결과가 나와야 했습니다.

## 발견한 것

왕복 테스트로 결함 세 가지를 찾았습니다. 모두 우리 자체 픽스처는 통과한 것이었습니다.

1. **중첩된 목록과 매핑이 텍스트로 나왔습니다.** 중첩된 값이 YAML이 아니라, 프로그래밍 언어 자체의 표기법으로 된 문자열로 쓰였습니다.
2. **키의 범위를 줄의 모양으로 추측했습니다.** 도구는 키의 값이 어디서 끝나는지를 들여쓰기와 줄의 모양으로 판단했습니다. 손으로 쓴 네 가지 형식이 frontmatter를 깨뜨렸습니다. 목록 중간의 0열 주석, 따옴표를 붙인 키, 0열에서 닫히는 플로 스타일 목록, 0열에서 이어지는 따옴표 문자열입니다. 수정은 각 키의 범위를 텍스트가 아니라 YAML 파서가 알려 주는 위치에서 가져오는 것이었습니다.
3. **CRLF 파일이 LF가 되었습니다.** 쓸 때마다 파일 전체가 LF 줄바꿈으로 바뀌어서, 키 하나를 바꿔도 모든 줄이 바뀐 것으로 보였습니다.

수정한 뒤 공식 유효성 검사 도구는 네 번들에서 오류 0건을 보고했습니다.

```text
round-trip: 4 bundles, every document, every key written once
  lines outside the written key changed:   0
  body bytes changed:                      0
  CRLF copies, same findings and output:   yes
```

## 비용과 하지 말아야 할 때

줄 단위 편집은 불러오고 덤프하는 방식보다 코드가 많습니다. 파서의 위치 정보가 필요하고, 사람들이 실제로 쓰는 YAML 형식을 하나하나 다루어야 합니다. 왕복 테스트는 돌려 볼 실제 번들이 있어야 하며, 그 번들을 테스트 환경에 복사해 최신 상태로 유지해야 합니다.

도구가 쓰는 frontmatter를 사람이 편집하지 않고 그 diff를 아무도 검토하지 않는다면 줄 단위 부분은 건너뛸 수 있습니다. 실행할 때마다 처음부터 다시 만드는 생성 번들은 자유롭게 덤프해도 됩니다. 사람이 손으로 쓰는 페이지에서는 건너뛸 수 없습니다. 특이한 형식은 거기서 나옵니다.

픽스처 테스트가 통과했다고 해서 믿지 마세요. 우리 픽스처는 파서를 만든 사람들이 썼으므로, 파서가 예상한 형식만 들어 있었습니다. frontmatter를 깨뜨린 네 가지 형식은 다른 사람들의 손에서 나왔습니다.

## 근거

문서 약 450개로 이루어진 실제 번들 네 개에서 모든 문서의 모든 키를 CRLF 줄바꿈이 있는 경우와 없는 경우로 써서 한 번 측정했습니다. 위의 수치는 그 실행에서 나온 것입니다. 여러분의 번들에는 다른 손으로 쓴 형식이 들어 있을 것이므로, 여러분의 번들에서 왕복 테스트를 돌려 보세요. 같은 문제의 YAML 쪽은 관련 페이지에서 다룹니다. [frontmatter만으로는 할 수 없었던 일](../limits/what-yaml-alone-cannot-do.md)을 참고하세요.
