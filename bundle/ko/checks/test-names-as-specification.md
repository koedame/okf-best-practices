---
type: Practice
title: 검사 도구의 테스트 이름을 "X일 때 Y"로 지으면 이름이 곧 명세가 됩니다
description: 번들 검사 도구의 테스트는 모두 조건과 기대하는 동작을 이름으로 삼습니다. 약 75개인 그 이름만 주었더니 LLM은 경계 사례에 관한 질문 24개에 10번 중 10번 모두 맞혔고, 이름이 없을 때는 평균 21개를 맞혔습니다. 검토에 주는 이점은 측정하지 않았습니다.
tags: [checks, testing, documentation]
x-okfbp-nav-title: "명세가 되는 테스트 이름"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/test-names-as-specification.md
x-okfbp-source-sha256: "a74513ec231bf44ff5da214b0a4e13b2751313820a4b14a59719a9e53c4c572b"
---

# 검사 도구의 테스트 이름을 "X일 때 Y"로 지으면 이름이 곧 명세가 됩니다

검사 도구의 테스트 이름을 모두 "when *조건*, *기대하는 동작*" 형태로 지으세요. 그러면 테스트 이름 목록이 곧 검사 도구의 명세가 됩니다. 무엇을 보고하고, 무엇을 무시하고, 문제가 생기면 어떻게 하는지가 이름에 드러납니다. 코드가 바뀔 때마다 따로 고쳐야 하는 규칙 문서를 누군가 관리할 필요도 없습니다.

## 있었던 일

팀의 번들 규칙용 검사 도구는 규칙이 하나씩 늘면서 커집니다. `type` 누락, 닿지 않는 페이지, 오래된 스탬프, 깨진 의존성 같은 규칙입니다. 규칙마다 예외 사례가 있고, 판단이 필요한 곳은 바로 그 예외 사례입니다. 일부러 제외한 페이지에도 frontmatter가 필요한가? 고장 난 보조 도구를 "최신"으로 취급해도 되는가? 이런 것을 나열한 별도의 규칙 문서는 코드의 변경을 따라가지 못하고 오래되기 쉽습니다. 오래되어도 실패하는 검사가 없기 때문입니다.

여기서 쓰는 검사 도구에는 파일 두 개에 걸쳐 테스트가 약 75개 있습니다. 이름은 모두 조건과 동작을 밝힙니다. 3개를 뺀 나머지는 "when ..., ..." 형태를 글자 그대로 쓰고, 그 3개는 대신 "even when"이나 "after"를 씁니다. 이 이름 규칙은 검사 도구뿐 아니라 리포지토리의 모든 테스트에 적용합니다. 테스트 함수 약 11,000개 가운데 93%가 이 형태를 글자 그대로 씁니다.

## 대응

패턴은 "when *어떤 상황*, *검사 도구가 하는 일*"이며, 테스트 이름에 완전한 문장으로 씁니다. 일부를 소개합니다.

```text
when a new page has no frontmatter, report it with the lines to add
when a page has frontmatter but no type, report "no type", not "no frontmatter"
when a page is excluded from being a concept, do not report missing frontmatter
when an excluded page no longer exists, report that its exclusion line should be removed
when the type is not in the vocabulary, report it with the vocabulary
when a page is not reachable from an index, report the line to add to the nearest index
when superseded_by is written from the repository root, report the page-relative path to use
when the traceability tool does not run, report it instead of treating pages as caught up
when the traceability tool's output has an unknown shape, report it instead of treating pages as caught up
when a page is stamped and its source has not changed, report so and leave the value unchanged
when there are no problems, exit 0 and print one line
```

코드 자체는 다른 테스트 파일과 다르지 않습니다.

```python
# tests/test_check_bundle.py  (illustrative)

def test_when_a_new_page_has_no_frontmatter_report_it_with_the_lines_to_add(tmp_bundle):
    tmp_bundle.write("how-to/rotate-keys.md", "# Rotate keys\n")
    out = run_checker(tmp_bundle)
    assert "how-to/rotate-keys.md: no frontmatter" in out.stdout
    assert "type:" in out.stdout and "description:" in out.stdout
    assert out.returncode == 1

def test_when_superseded_by_is_written_from_the_repository_root_report_the_relative_path(tmp_bundle):
    ...
```

스위트를 상세 출력 모드로 돌리면 명세가 그대로 출력됩니다.

```text
$ pytest tests/test_check_bundle.py -v
test_when_a_new_page_has_no_frontmatter_report_it_with_the_lines_to_add PASSED
test_when_a_page_has_frontmatter_but_no_type_report_no_type_not_no_frontmatter PASSED
...
```

실제로 얻은 이점은 다음과 같습니다.

- **이름으로 검토할 수 있습니다**. 검사 도구를 바꾸면 어떤 테스트 이름이 추가되거나 바뀌었는지가 드러납니다. 검토자는 그 이름부터 읽고 어떤 동작이 바뀌었는지 압니다.
- **결정이 강제되는 곳에 기록됩니다**. "고장 난 보조 도구는 통과로 치지 않는다"가 테스트 이름입니다. 이 이름은 코드와 어긋날 수 없습니다. 동작이 바뀌면 바로 이 이름을 단 테스트가 실패하기 때문입니다.
- **어디서 시작할지 알 수 있습니다**. 새 기여자나 규칙 변경을 요청받은 에이전트는 이름을 1분 안에 훑어보고, 바꾸려는 동작에 가장 가까운 테스트를 찾을 수 있습니다.

## 비용과 적용하지 말아야 할 경우

- **이름이 깁니다**. 조건과 동작을 합치면 식별자가 길어집니다. 테스트 러너와 편집기는 문제없이 다루지만, 테스트 출력의 한 줄이 넓어질 수 있습니다.
- **이름이 실제 동작과 맞도록 유지해야 합니다**. 동작이 바뀌면 이름도 함께 바뀌어야 합니다. 이름은 한 가지를 말하는데 본문은 다른 것을 검사하는 테스트는, 이름이 없는 테스트보다 나쁩니다. 실제로 그런 테스트를 하나 찾았습니다. "when an argument is not understood, print usage and exit 2"는 인자 목록 네 가지를 검사하지만, 페이지 이름 자리에 알 수 없는 플래그를 넣으면 여전히 페이지 이름으로 읽히고 1로 종료합니다. 이름이 약속하는 범위가 본문이 실제로 검사하는 범위보다 넓은 것입니다.
- **의도가 아니라 동작을 다룹니다**. 이름은 검사 도구가 무엇을 하는지만 말하고, 규칙이 왜 있는지는 말하지 않습니다. 이유는 규칙을 도입한 의사 결정 기록 같은 다른 곳에 적어 두세요.

검사 도구에 규칙이 세 개뿐이고 예외 사례가 없다면 평범한 테스트 이름으로 충분합니다. 이 패턴은 예외 사례에 판단이 담기기 시작할 때부터 효과가 있습니다.

## 근거

근거 수준은 제목의 주장, 곧 이름 목록을 명세로 읽을 수 있다는 주장에 대해 `measured`(측정)입니다. 실제로 쓰는 방식이며, 검사 도구의 테스트 약 75개 전부에 적용했습니다. 검토 시간이나 결함이 줄어드는지는 측정하지 않았습니다. 이 가이드를 쓰면서 보조 도구가 고장 났을 때 검사 도구가 어떻게 동작하는지([검사 도구가 실행되지 못했을 때 답은 "통과"가 아닙니다](checkers-must-fail-closed.md))를 확인할 때는 테스트 본문이 아니라 테스트 이름을 읽었습니다.

측정한 부분도 있습니다. 위의 수치는 스크립트로 이름을 집계한 결과이고, 작은 읽기 테스트도 돌렸습니다. 도구를 쓰지 않는 언어 모델에게 검사 도구의 동작에 관한 질문 11개에 답하게 했습니다. 테스트 이름 목록만 주고 세 번, 목록 없이 세 번입니다. 이름이 있을 때는 매번 11개 중 10개를 맞혔고, 없을 때는 11개 중 9개를 맞혔습니다. 질문 대부분은 상식으로 짐작할 수 있는 것이었으므로, 이 테스트는 이름의 가치를 거의 보여 주지 못합니다. 분명한 결과는 하나입니다. 알 수 없는 플래그를 넣으면 어떻게 되는지 물었을 때, 여섯 번 모두 위의 이름을 근거로 "2로 종료한다"고 답했고 여섯 번 모두 틀렸습니다. 이름을 믿는 독자는 이름의 실수까지 물려받습니다. 이 약점을 피하도록 두 번째 읽기 테스트를 만들었습니다. 상식으로는 어느 쪽으로도 답할 수 있는 경계 사례에 관해 예·아니요 질문 24개를 썼습니다. 예를 들어 제외된 페이지에도 frontmatter가 필요한지, 넘겨받은 린트 결과가 비어 있으면 검사 도구가 린트를 직접 돌리는지 같은 질문입니다. 조건마다 같은 짧은 검사 도구 설명을 주고 10번씩 실행했습니다. 이름 목록이 있을 때 모델은 10번 모두 24개 중 24개를 맞혔습니다. 목록이 없을 때는 평균 24개 중 21개였고, 범위는 19~24개였습니다. 차이는 질문 다섯 개에서 났습니다. 그 질문에서 이름 없이 실행한 결과는 절반 이하로만 맞았고, 그중 두 질문에서는 대부분 틀린 쪽을 골랐습니다. 나머지 19개 질문은 이름이 없어도 짐작할 수 있었습니다.

한계가 두 가지 남습니다. 정답은 테스트 이름에서 가져왔고 그중 3개만 코드와 대조했으므로, 이 테스트가 측정한 것은 이름이 무엇을 말하는지이지 이름이 사실인지가 아닙니다. 위의 알 수 없는 플래그 사례가 보여 주듯 이름은 틀릴 수 있습니다. 또 측정한 것은 질문에 답하는 독자이지, 변경을 읽는 검토자가 아닙니다. 이름이 검토를 빠르게 한다는 것은 여전히 경험에 근거합니다.
