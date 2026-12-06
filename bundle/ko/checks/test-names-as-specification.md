---
type: Practice
title: 검사 도구의 테스트 이름을 "X일 때 Y"로 짓면 이름이 곧 명세가 됩니다
description: 번들 검사 도구의 테스트는 모두 조건과 기대하는 동작으로 이름을 짓습니다. 테스트 이름 72개가 검사 도구의 규칙집처럼 읽히고, 검토자는 테스트 본문을 읽지 않고도 변경이 어떤 동작에 영향을 주는지 알 수 있습니다.
tags: [checks, testing, documentation]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/test-names-as-specification.md
x-okfbp-source-sha256: "f4318d6066a05aab2ef032d6ed6957eaa42b11551ee6dde271a3bc941e7ac90a"
---

# 검사 도구의 테스트 이름을 "X일 때 Y"로 짓면 이름이 곧 명세가 됩니다

검사 도구의 테스트 이름을 모두 "when *조건*, *기대하는 동작*" 형태로 지으십시오. 그러면 테스트 이름 목록이 곧 검사 도구의 명세가 됩니다. 무엇을 보고하고, 무엇을 무시하고, 문제가 생기면 어떻게 하는지가 드러납니다. 코드와 보조를 맞춰야 하는 별도의 규칙 문서를 아무도 관리하지 않아도 됩니다.

## 있었던 일

번들 규칙을 위한 검사 도구는 규칙이 하나씩 늘면서 자랍니다. `type` 누락, 닿지 않는 페이지, 오래된 스탬프, 깨진 의존성 같은 규칙입니다. 규칙마다 예외 사례가 있고, 결정은 그 예외 사례에 들어 있습니다. 일부러 제외한 페이지에도 frontmatter가 필요한가? 고장 난 보조 도구를 "최신이다"로 취급해도 되는가? 이런 것을 나열한 별도의 규칙 문서는 코드보다 뒤처지기 쉽습니다. 뒤처져도 실패하는 것이 없기 때문입니다.

우리 검사 도구에는 파일 두 개에 걸쳐 테스트가 72개 있고, 이름은 모두 하나의 패턴을 따릅니다. 이 이름 규칙은 검사 도구뿐 아니라 리포지토리의 모든 테스트에 적용합니다.

## 한 일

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

코드로 보면 다른 테스트 파일과 다르지 않습니다.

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

스위트를 자세한 출력으로 돌리면 명세가 출력됩니다.

```text
$ pytest tests/test_check_bundle.py -v
test_when_a_new_page_has_no_frontmatter_report_it_with_the_lines_to_add PASSED
test_when_a_page_has_frontmatter_but_no_type_report_no_type_not_no_frontmatter PASSED
...
```

실제로 얻는 것은 다음과 같습니다.

- **이름으로 하는 검토.** 검사 도구의 변경은 어떤 테스트 이름이 추가되거나 바뀌었는지 보여 줍니다. 검토자는 그것부터 읽고 어떤 동작이 움직였는지 압니다.
- **결정이 강제되는 곳에 기록됩니다.** "고장 난 보조 도구는 통과로 치지 않는다"가 테스트 이름입니다. 바뀌면 실패하는 것이 바로 그 코드이므로 코드와 어긋날 수 없습니다.
- **시작할 곳.** 새 기여자나 규칙을 바꾸라는 요청을 받은 에이전트는 이름을 1분 만에 읽고, 바꾸려는 동작에 가장 가까운 테스트를 찾을 수 있습니다.

## 비용, 그리고 하지 말아야 할 때

- **이름이 깁니다.** 조건과 동작을 합치면 긴 식별자가 됩니다. 테스트 러너와 편집기는 이를 처리하지만 테스트 출력 한 줄이 넓어질 수 있습니다.
- **이름을 정직하게 유지해야 합니다.** 동작이 바뀌면 이름도 함께 바뀌어야 합니다. 이름은 한 가지를 말하고 본문은 다른 것을 검사하는 테스트는, 이름 없는 테스트보다 나쁩니다.
- **의도가 아니라 동작을 다룹니다.** 이름은 검사 도구가 무엇을 하는지 말할 뿐 규칙이 왜 있는지는 말하지 않습니다. 이유는 규칙을 도입한 의사 결정 기록처럼 다른 곳에 두십시오.

검사 도구에 규칙이 세 개뿐이고 예외 사례가 없다면 평범한 테스트 이름으로 충분합니다. 이 패턴은 예외 사례가 결정을 담기 시작할 때부터 값을 합니다.

## 어떻게 알았나

이것은 우리가 하는 방식이며 검사 도구의 테스트 72개 전부에 적용했습니다. 이것이 검토 시간이나 결함을 줄이는지는 측정하지 않았습니다. 이 가이드를 쓰면서 보조 도구가 고장 났을 때 검사 도구가 어떻게 동작하는지([검사 도구가 실행되지 못했을 때 답은 "통과"가 아닙니다](checkers-must-fail-closed.md))를 확인할 때는 테스트 본문이 아니라 테스트 이름을 읽었습니다.
