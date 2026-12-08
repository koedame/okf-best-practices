---
type: Practice
title: 건드리지 않은 바이트는 모두 그대로 두고, 실제 번들로 증명하세요
description: frontmatter를 다시 쓰는 도구는 바꾸려는 줄만 바꾸고 나머지는 바이트 단위로 그대로 두어야 합니다. 문서 약 450개로 된 실제 번들 네 개에서 모든 키를 왕복시켜 보니, 테스트 픽스처로는 잡지 못한 결함 세 가지가 나왔습니다.
tags: [extensions, frontmatter, tools, testing]
x-okfbp-nav-title: "건드리지 않은 바이트 보존"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /extensions/preserve-what-you-did-not-touch.md
x-okfbp-source-sha256: "d9c197b4e976f43dbdde339b556e3a32ec42449fd54bd7ae2258288e4467eaca"
---

# 건드리지 않은 바이트는 모두 그대로 두고, 실제 번들로 증명하세요

도구가 페이지를 쓸 때, 바꾸려던 줄이 아닌 나머지는 모두 바이트 단위로 그대로 나와야 합니다. 다른 키, 키의 순서, 따옴표, 주석, 줄바꿈, 본문이 모두 해당합니다. 직접 만든 픽스처만이 아니라 사람이 쓴 실제 번들로 시험하세요. 픽스처를 모두 통과한 도구에서도 결함이 세 가지 나왔습니다.

## 왜 중요한가

우선 명세가 요구합니다. 기존 파일을 바꾸는 생산자는 바꾸지 않은 값을 다시 서식화해서는 안 되고(SHOULD NOT), 모르는 키를 유지해야 합니다(MUST)([OKF v0.3 §4, §4.1](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). `index.md`를 다시 생성하는 생산자는 그 frontmatter를 유지해야 합니다(MUST)(§8.1).

검토에도 중요합니다. 해시 하나를 기록하는 도구가 키 스무 개의 순서까지 바꾸면, 정작 중요한 변경 하나가 diff에 묻히고, 그러다 보면 검토자는 도구가 만든 diff를 읽지 않게 됩니다.

## 대응

추적성 도구는 YAML을 불러와 다시 덤프하지 않고, frontmatter를 줄 단위로 편집합니다. 파싱한 매핑을 덤프하면 주석, 따옴표 스타일, 키 순서, 플로 스타일 목록이 사라지고, 아무도 건드리지 않은 줄까지 다시 쓰이기 때문입니다.

시험에는 실제 번들 네 개를 썼습니다. 도구 자체의 문서와 다른 세 프로젝트의 문서 번들로, 문서는 모두 약 450개입니다. 테스트는 모든 문서의 모든 키에 새 값을 쓰고, 그 결과를 원본과 비교합니다.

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

CRLF 사본에서도 검사 결과와 출력이 같아야 합니다.

## 찾아낸 결함

왕복 테스트에서 결함 세 가지가 나왔는데, 모두 자체 픽스처로는 통과했던 것입니다.

1. **중첩된 목록과 매핑이 문자열로 쓰였습니다**. 중첩된 값이 YAML이 아니라 프로그래밍 언어 자체의 표기법으로 된 문자열로 기록되었습니다.
2. **키의 범위를 줄의 모양으로 추측했습니다**. 도구는 키의 값이 어디서 끝나는지를 들여쓰기와 줄의 모양으로 판단했습니다. 그 결과 손으로 쓴 네 가지 형식에서 frontmatter가 깨졌습니다. 목록 중간에 있는 0열 주석, 따옴표를 붙인 키, 0열에서 닫히는 플로 스타일 목록, 0열에서 이어지는 따옴표 문자열입니다. 각 키의 범위를 텍스트 모양이 아니라 YAML 파서가 알려 주는 위치로 정하도록 고쳤습니다.
3. **CRLF 파일이 LF로 바뀌었습니다**. 쓸 때마다 파일 전체의 줄바꿈이 LF로 바뀌어, 키 하나만 바꿔도 모든 줄이 바뀐 것으로 보였습니다.

고친 뒤에는 공식 유효성 검사 도구가 네 번들 모두에서 오류 0건을 보고했습니다.

```text
round-trip: 4 bundles, every document, every key written once
  lines outside the written key changed:   0
  body bytes changed:                      0
  CRLF copies, same findings and output:   yes
```

## 비용과 적용하지 말아야 할 경우

줄 단위 편집은 불러와서 덤프하는 방식보다 코드가 많이 듭니다. 파서의 위치 정보가 필요하고, 사람들이 실제로 쓰는 YAML 형식을 하나하나 처리해야 합니다. 왕복 테스트에는 돌려 볼 실제 번들이 필요하고, 그 번들을 테스트 환경에 복사해 최신 상태로 유지해야 합니다.

도구가 쓰는 frontmatter를 사람이 편집하지 않고 그 diff를 아무도 검토하지 않는다면, 줄 단위 편집은 생략해도 됩니다. 실행할 때마다 처음부터 다시 만드는 생성 번들은 마음대로 덤프해도 됩니다. 사람이 손으로 쓰는 페이지에서는 생략할 수 없습니다. 특이한 형식이 나오는 곳이 바로 그런 페이지이기 때문입니다.

픽스처 테스트를 통과했다고 안심하지 마세요. 픽스처는 파서를 만든 사람들이 썼기 때문에 파서가 예상한 형식만 들어 있었습니다. frontmatter를 깨뜨린 네 가지 형식은 모두 다른 사람이 쓴 것이었습니다.

## 근거

근거 수준은 `measured`(측정)입니다. 문서 약 450개로 된 실제 번들 네 개에서, 모든 문서의 모든 키를 CRLF 줄바꿈이 있을 때와 없을 때로 나누어 써 보며 한 번 측정했습니다. 위의 수치는 그때의 실행 결과입니다. 다른 번들에는 다른 사람이 쓴 다른 형식이 들어 있을 것이므로, 각자의 번들에서 왕복 테스트를 돌려 보세요. 같은 문제를 YAML 쪽에서 본 내용은 [frontmatter만으로는 할 수 없었던 일](../limits/what-yaml-alone-cannot-do.md)을 참고하세요.
