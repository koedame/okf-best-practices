---
type: Practice
title: 다른 도구가 자기 형식으로 읽는 파일은 번들 바깥에 둡니다
description: 에이전트 규칙 파일, 지침 파일처럼 도구가 정해진 형태로 읽는 Markdown은 그 형태를 유지하고 모든 번들 바깥에 두어야 합니다. 시험 삼아 에이전트의 규칙 파일에 OKF frontmatter와 인덱스를 넣었더니, 에이전트가 항상 불러오는 컨텍스트가 약 65KB에서 약 90KB로 커졌습니다.
tags: [adoption, scope, agents]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/decide-what-stays-outside.md
x-okfbp-source-sha256: "b8bd198af8ac74847c7e2bfe0fa56c1627131e87784e0652982ee5d17a199f08"
---

# 다른 도구가 자기 형식으로 읽는 파일은 번들 바깥에 둡니다

마이그레이션하기 전에, 어떤 도구가 이미 정해진 형태로 읽고 있는 Markdown 파일을 목록으로 만들고 모든 번들에서 제외하세요. 도구가 자기 형식으로 파일을 읽는다면, 그 파일에 OKF frontmatter를 넣거나 옆에 `index.md`를 두는 순간 도구가 보는 내용이 달라집니다.

## 있었던 일

리포지토리에는 문서 말고도 세 종류의 Markdown이 있었습니다.

- **코딩 에이전트의 규칙 파일**. 이름이 점으로 시작하는 디렉터리에 있습니다. 각 파일에는 고유한 frontmatter 키가 있어, 그 규칙을 어느 소스 경로에 적용할지 에이전트에게 알려 주었습니다. 에이전트는 이 중 일부를 호출할 때마다 불러왔습니다.
- **최상위 지침 파일**. 에이전트가 세션을 시작할 때마다 읽는 파일입니다.
- **에이전트용 스킬 파일**. 고유한 필수 frontmatter 키가 있습니다.

이전 실험에서 규칙 디렉터리에 `index.md`를 넣고 규칙 파일에 OKF frontmatter를 추가해 본 적이 있습니다. 에이전트가 호출할 때마다 불러오는 텍스트가 파일 전체 기준으로 약 65KB에서 약 90KB로 커졌습니다. frontmatter가 없어도 약 75KB였고, 인덱스만으로 약 8.7KB가 늘었습니다. 그 컨텍스트를 65,000바이트로 제한하던 기존 테스트가 실패했습니다. 각 페이지에 해시 목록만 추가했을 때도 마찬가지였습니다.

## 대응

세 종류 모두 OKF에서 제외했습니다. frontmatter는 에이전트가 기대하는 형태 그대로 두었고, 규칙 디렉터리에는 `index.md`를 넣지 않았습니다.

명세는 이미 점 디렉터리를 제외합니다. 이름이 `.`로 시작하는 파일과 디렉터리는 번들에 포함되지 않습니다([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). 최상위 지침 파일은 번들이 된 문서 디렉터리 바깥에 있었습니다. 따라서 경계는 명세와 기존 디렉터리 배치에 따라 정해졌습니다. 나중에 누군가 이 경계를 "고치지" 않도록 글로 적어 두었습니다.

```
.agent/rules/          outside: dot directory (OKF v0.3 §3.2), own frontmatter keys
.agent/skills/         outside: dot directory, own frontmatter keys
AGENT.md               outside: read on every session, not under a bundle
docs/how-to/           bundle
docs/decisions/        bundle
```

파일마다 누가 어떤 형태로 읽는지 따져 보고 정합니다.

| 질문 | "예"일 때 |
|---|---|
| 도구가 자기 키로 frontmatter를 파싱하는가? | 바깥에 두거나, frontmatter 없이 번들 안에 둡니다(아래 참고). |
| 에이전트가 호출할 때마다 컨텍스트로 불러오는가? | 그 파일이 있는 곳에는 `index.md`를 두지 않습니다. |
| 일반 텍스트로 어딘가에 복사하거나 보내는가? | [frontmatter는 내보내기를 깨뜨립니다](frontmatter-breaks-exports.md)를 참고하세요. |

번들 디렉터리 안에 있어야 하지만 OKF frontmatter를 달 수 없는 파일은 개념이 아닌 파일로 그 자리에 둘 수 있습니다. `type`이 없는 `.md` 파일은 소비자가 건너뜁니다(OKF v0.3 §3.2). 의도적으로 둔 것임을 다음 사람이 알 수 있도록 이유를 표에 적어 두세요. [제외에는 이유가 필요합니다](exclusions-need-reasons.md)를 참고하세요.

## 비용과 적용하지 말아야 할 경우

- **에이전트의 규칙은 OKF 도구에 보이지 않습니다**. 번들을 읽는 소비자는 에이전트가 어떤 행동 지시를 받는지 볼 수 없습니다. 에이전트는 자기 규칙을 직접 읽으므로, 이 점은 감수했습니다.
- **한 리포지토리에 두 가지 관례가 공존합니다**. 기여자는 어느 Markdown 파일이 OKF이고 어느 것이 아닌지 알아야 합니다. 점 디렉터리 규칙 덕분에 대부분은 경로만 보고 알 수 있습니다.

어떤 도구도 Markdown을 정해진 형태로 읽지 않는다면 바깥에 둘 것이 없습니다. OKF 소비자가 에이전트의 규칙을 볼 수 있기를 원한다면, 에이전트가 불러오는 파일을 바꾸지 말고 별도의 사본을 번들에 게시하세요. 항상 불러오는 컨텍스트에 인덱스가 들어가는 것 자체가 왜 문제인지는 [항상 불러오는 컨텍스트 안의 인덱스](../index-and-log/indexes-in-always-loaded-context.md)에서 설명합니다.

## 근거

근거 수준은 `anticipated`(예측)입니다. 마이그레이션하기 전에 결정했고, 규칙 디렉터리에 인덱스를 둔 채 에이전트를 평소 작업에 써 본 적은 없습니다. 바이트 수는 한 번의 측정 실험에서 얻었습니다. 아무것도 넣지 않았을 때 약 65KB, 각 페이지에 해시 목록을 추가하면 약 73KB, OKF frontmatter 전체와 링크, 인덱스 파일 두 개를 더하면 약 90KB였습니다. 쓰는 에이전트에 따라 불러오기 규칙과 제한은 다를 것입니다.
