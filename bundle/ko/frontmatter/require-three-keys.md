---
type: Practice
title: "title과 description을 필수로 하세요: 파일 이름이 번호일 때, LLM 독자가 인덱스에서 맞는 페이지를 찾은 것은 100번 중 제목이 있으면 95번, 없으면 6번이었습니다"
description: 명세가 필수로 정한 키는 type뿐이지만, 인덱스의 각 줄은 title과 description으로 만듭니다. 직접 만드는 번들에서는 세 키를 모두 필수로 하고, 키가 빠진 페이지는 거부하세요. 거부 메시지는 실패한 원인마다 다르게 쓰세요. 이 가이드의 파일 이름을 번호로 바꾸어 한 조회 시험에서는 제목이 차이를 만들었고, 제목이 완전한 문장일 때 설명은 그 위에 더한 것이 없었습니다.
tags: [frontmatter, index, checks]
x-okfbp-nav-title: "필수 키 세 가지"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/require-three-keys.md
x-okfbp-source-sha256: "73c3ffd360bf11f71305c1d4519fef6d54d42236deb4362334a13aeededd1a83"
---

# title과 description을 필수로 하세요: 파일 이름이 번호일 때, LLM 독자가 인덱스에서 맞는 페이지를 찾은 것은 100번 중 제목이 있으면 95번, 없으면 6번이었습니다

[명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)가 필수로 정한 frontmatter 키는 `type` 하나입니다. 여기서는 `type`, `title`, `description` 세 개를 필수로 합니다. 원하던 인덱스를 만들려면 줄마다 제목과 설명이 있어야 하기 때문입니다. 직접 정하고 검사로 강제하는 규칙입니다. 조회 시험에서는, 파일 이름만으로 페이지가 무엇인지 이미 알 수 있는 곳이라면 이 규칙의 효과가 작았습니다. 파일 이름이 번호뿐인 곳에서는, 제목이 없는 인덱스로는 LLM 독자가 짐작으로 고를 수밖에 없었습니다.

## 명세가 요구하는 것

명세는 `type`만으로 충분하다고 분명히 말합니다. "`type` is the only key that is always required. A concept that has only `type` is fully conformant"(`type`은 항상 필수인 유일한 키입니다. `type`만 있는 개념도 완전히 적합합니다) (OKF v0.3 §4.1). `title`, `description`, `resource`, `tags`는 선택 사항입니다(OKF v0.3 §4.1).

한편 명세는 인덱스를 `* [Title](url) - description` 형식의 줄 목록으로 정의하고, 항목마다 개념의 `description`을 넣는 것이 좋다고(SHOULD) 합니다(OKF v0.3 §8). 명세가 권하는 인덱스를 만들려면, 명세가 필수로 정하지 않은 키 두 개가 있어야 하는 셈입니다. 페이지에 `description`이 없으면 인덱스 줄을 쓰는 사람이 설명을 지어내야 하는데, 이렇게 지어낸 줄이 읽는 사람을 잘못 이끌기 쉽습니다.

이 세 키를 고른 이유가 하나 더 있습니다. v0.1부터 v0.3까지 호환성이 손상되는 변경은 타임스탬프, 인용, 경로 해석, trust tier에서만 있었고, 이 세 키는 한 번도 바뀌지 않았습니다(OKF v0.3 §13.1, Appendix B.1).

## 대응

번들의 모든 개념에 아래와 같은 frontmatter를 둡니다. `tags`는 선택 사항입니다.

![명세가 필수로 정한 키는 type뿐이고, title과 description은 인덱스의 각 줄을 만드는 재료입니다.](require-three-keys.svg)

```markdown
---
type: Playbook
title: Rotate the signing key
description: Replace the signing key every 90 days and keep the old key valid for seven days so running clients can switch.
tags: [security, keys]
---
```

규칙을 어긴 페이지는 직접 만든 검사 도구에서 거부합니다. 실패한 원인마다 고치는 방법이 다르므로 메시지도 원인별로 나눕니다.

```text
how-to/rotate-keys.md: no frontmatter. Add type, title and description between --- lines at the top. type is one of: Overview, Concept, Playbook, Reference, Policy
how-to/restore-backup.md: frontmatter has no type. Add a type line; type is one of: Overview, Concept, Playbook, Reference, Policy
how-to/old-notes.md: frontmatter is not a YAML mapping (line 3: mapping values are not allowed here)
how-to/purge-cache.md: frontmatter is missing description
```

frontmatter가 없는 페이지에는 블록 전체를 추가해야 합니다. frontmatter는 있지만 `type`이 없는 페이지는 한 줄만 추가하면 됩니다. YAML이 파싱되지 않는 페이지는 무엇보다 먼저 구문을 고쳐야 합니다. 명세는 frontmatter가 YAML 1.2 매핑으로 파싱되어야 한다고 요구합니다(OKF v0.3 §4). 이것을 "frontmatter가 잘못되었습니다" 같은 메시지 하나로 뭉뚱그리면, 작성자는 엉뚱한 곳을 살피게 됩니다.

한 페이지를 다섯 가지 방법으로 망가뜨려 보았습니다. 방법마다 번들 사본을 따로 만들고, 직접 만든 검사 도구와 공식 유효성 검사 도구를 모두 실행했습니다.

| 망가뜨린 방법 | 공식 유효성 검사 도구 | 직접 만든 검사 도구 |
|---|---|---|
| frontmatter 삭제 | 경고: 개념이 아님 | frontmatter 없음. type, title, description을 추가하라고 안내 |
| `type` 삭제 | 경고: 개념이 아님(위와 같음) | frontmatter에 type이 없음 |
| YAML 구문 깨뜨림 | 오류: frontmatter를 파싱할 수 없음 | YAML 매핑이 아님. 줄과 열을 표시 |
| `description` 삭제 | 보고 없음 | frontmatter에 description이 없음 |
| `title` 삭제 | 보고 없음 | frontmatter에 title이 없음 |

명세로만 보면 유효성 검사 도구의 판정이 맞습니다. 마지막 두 페이지는 적합하기 때문입니다. 다만 처음 두 경우는 한쪽은 블록 전체를, 다른 쪽은 한 줄만 추가하면 되는데도 같은 메시지가 나옵니다. 직접 만든 검사 도구는 이 경우들을 그대로 테스트 이름으로 삼았으므로, 테스트 목록이 규칙의 명세 역할도 합니다. [테스트 이름이 곧 명세](../checks/test-names-as-specification.md)를 참고하세요.

`README.md`나 에이전트용 지침 파일처럼, 개념이 아니고 앞으로도 개념으로 만들지 않을 Markdown 파일도 있습니다. 명세도 이런 파일은 `type` 없이 번들 안에 두어도 된다고 합니다(OKF v0.3 §3.2). 이런 파일은 이유를 적어 제외 표에 올려 두고, 검사 도구가 우연히가 아니라 의도해서 건너뛰게 합니다. [제외에는 이유가 필요합니다](../adopt/exclusions-need-reasons.md)를 참고하세요.

## 비용과 적용하지 말아야 할 경우

가장 큰 비용은 설명을 쓰는 일입니다. 페이지마다 누군가 그 페이지를 읽고 쓴 문장이 있어야 하므로, 기존 페이지 약 360개를 옮길 때도 한 페이지씩 읽고 썼습니다. [설명은 페이지를 읽고 쓰기](write-descriptions-by-reading.md)를 참고하세요.

이 규칙은 생산자 쪽 규칙이므로 직접 쓰는 번들에만 적용하고, 읽기만 하는 번들에는 적용하지 마세요. 소비자는 선택 키가 없다는 이유로 개념을 거부해서는 안 됩니다(OKF v0.3 §11). 도구가 다른 사람의 번들을 읽는다면, `title`이 없을 때는 파일 이름으로, `description`이 없을 때는 빈 설명으로 대체하세요.

키가 없으면 독자가 무엇을 잃는지 시험했습니다. 이 가이드(약 150페이지)의 인덱스를 여러 버전으로 만들었습니다. 어느 인덱스도 보지 않은 다른 작성자가 페이지 본문을 바탕으로 질문 25개를 썼고, 그 질문의 페이지 가운데 5개는 모든 인덱스에서 뺐습니다. LLM 독자가 인덱스만 보고 질문마다 페이지 하나를 골랐습니다.

먼저 이 가이드의 파일 이름을 그대로 두었습니다. 한 인덱스에는 페이지마다 제목, 경로, 설명을 넣었습니다. 다른 인덱스에는 `type`만 있는 페이지에서 독자가 대신 쓰게 되는 것, 즉 제목 자리에 파일 이름, 그리고 경로만 넣고 설명은 넣지 않았습니다. 버전마다 세 번 실행했습니다.

| 인덱스 줄, 이 가이드의 파일 이름 | 맞는 페이지(답 60개) |
|---|---|
| 제목, 경로, 설명 | 60개(100%) |
| 파일 이름과 경로만 | 56개(93%) |

이 차이는 우연일 수 있습니다(p = 0.12). 이 가이드의 파일 이름은 제목을 줄인 것이어서, 대체한 줄도 쓸 만했습니다.

많은 번들은 `REQ-0012.md`처럼 식별자로 파일 이름을 짓습니다. 우리가 세어 본 리포지토리 하나에서는 추적성 도구가 쓰는 페이지의 절반 이상이 이런 이름이었습니다. 그래서 같은 가이드의 모든 페이지를 `checks/DOC-0042.md`처럼 절 디렉터리 안의 번호 파일로 바꾸고, 같은 질문을 그대로 썼습니다. 버전마다 다섯 번 실행했습니다.

| 인덱스 줄, 번호 파일 이름 | 맞는 페이지(답 100개) |
|---|---|
| 제목, 경로, 설명 | 95개(95%) |
| 제목과 경로, 설명 없음 | 95개(95%) |
| 파일 이름과 경로만 | 6개(6%) |

제목이 없으면, 모든 실행에서 맞는 페이지를 찾은 질문은 20개 중 하나도 없었습니다. 제목이 있으면 20개 중 19개가 그랬습니다. 완전한 줄은 질문 19개에서 대체한 줄보다 나았고, 뒤진 질문은 하나도 없었습니다(p < 0.001).

이 시험에서는 설명이 더한 것이 없었습니다. 이 가이드의 제목이 완전한 문장이기 때문입니다. 제목이 별것을 알려 주지 않는 곳에서는 설명이 중요했습니다. 제목이 코드명인 프로젝트 번들의 인덱스에서, LLM 독자가 맞는 번들을 고른 비율은 설명이 없을 때 65%, 있을 때 89%였습니다. [설명은 페이지를 읽고 쓰기](write-descriptions-by-reading.md)를 참고하세요.

인덱스를 읽는 사람이 없거나, 제목과 요약이 이미 있는 원본에서 생성기가 페이지와 메타데이터를 함께 만들어 낸다면 이 규칙은 건너뛰세요. 어느 쪽이든 키를 더해 봐야 읽는 사람은 늘지 않고 일만 늘어납니다.

도구가 관리하는 번들의 frontmatter에는 이 세 키보다 훨씬 많은 값이 들어갑니다. 무엇을 frontmatter로 옮기고 무엇을 본문에 남기는지는 [도구가 비교하는 값은 frontmatter에, 독자가 따져 볼 내용은 본문에 두세요](what-moves-to-frontmatter-and-what-stays-in-the-body.md)에서 다룹니다.

## 근거

근거 수준은 제목의 주장에 대해 `measured`(측정)입니다. 시험은 LLM 모델 하나, 번호 파일로 이름을 바꾼 약 150페이지의 가이드 하나, 질문 25개, 버전마다 다섯 번 실행으로 했고, 정확히 일치하는지를 스크립트로 채점했습니다. 실행 전에, 향상이 10%p 미만이거나 p가 0.05 이상이면 주장을 뒷받침하지 않는 것으로 본다고 적어 두었습니다. 향상은 89%p였습니다. 제목이 있는 실행은 매번 글자 하나 다르지 않은 같은 답을 냈으므로, 이 결과는 답 100개가 아니라 질문 20개로 읽어야 합니다. 사람 독자는 시험하지 않았고, 키를 필수로 하면 작성자가 더 나은 설명을 쓰게 되는지도 시험하지 않았습니다.

나머지는 `reasoned`(추론)이거나 직접 센 것입니다. 명세의 인덱스 형식(OKF v0.3 §8)에서 규칙을 이끌어 냈고, 검사로 강제했습니다. 제목이 짧을 때 설명이 도움이 된다는 것은 이 시험이 아니라 프로젝트 번들에 대한 별도의 시험에서 나온 것입니다. 관련된 시험에서, 페이지를 OKF 형태로 만들어도 LLM 에이전트가 맞게 답한 질문의 수는 바뀌지 않았습니다. [구조는 정확도를 높이지 못했습니다](../agents/structure-did-not-raise-accuracy.md)를 참고하세요.

검사 대상 번들에서 개념 페이지 약 1,700개는 모두 title과 description이 있고, 그 페이지들을 가리키는 인덱스 줄 약 1,700개에도 모두 설명이 있습니다. 그 줄의 96%는 페이지의 description을 글자 그대로 옮긴 것입니다. 나머지 4%는 줄을 쓸 때 줄이거나 바꾸어 썼으므로, 키를 필수로 해도 인덱스 줄이 페이지와 어긋날 수 있습니다. 이 규칙 없이 운영되는 큰 번들은 찾지 못해 비교하지 못했습니다. 함께 쓰는 추적성 도구도 두 키를 모두 필수로 하므로, 그 도구로 만든 페이지에도 두 키가 다 있습니다. 위의 실패 메시지 다섯 가지는 사본에서 한 번 실행한 결과입니다.
