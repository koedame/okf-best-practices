---
type: Practice
title: 마이그레이션한 페이지와 하지 않은 페이지는 한 번들에 둘 수 있습니다
description: type이 없는 Markdown 파일은 개념이 아니며 소비자가 건너뛰므로, 절반만 마이그레이션한 번들도 적합합니다. 이를 이용해 점진적으로 마이그레이션하되, 예외 목록은 검사 도구에 두고 마이그레이션이 끝나면 지우십시오.
tags: [adoption, migration, conformance]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/mixed-bundles-are-valid.md
x-okfbp-source-sha256: "ffe46c587731ef7cb0d03bfc9c7ae6c16b34169d21b5717b70db4bc3194496e0"
---

# 마이그레이션한 페이지와 하지 않은 페이지는 한 번들에 둘 수 있습니다

디렉터리를 번들로 만들기 위해 마이그레이션을 끝낼 필요는 없습니다. 비어 있지 않은 `type`이 없는 `.md` 파일은 개념이 아닙니다. 소비자는 그 파일을 건너뛰고, 적합성에도 영향을 주지 않습니다([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). 마이그레이션이 끝날 때까지 옛 페이지와 새 페이지가 나란히 있어도 됩니다.

## 있었던 일

첫날에 문서 디렉터리를 하나씩 번들로 만들었고, 그 안의 페이지 약 360개에는 아직 OKF frontmatter가 없었습니다. 깨지는 것은 없었습니다. 무엇이 개념인지에 대한 명세의 규칙은 소비자의 규칙입니다. 파일은 `.md`로 끝나야 하고, 예약된 이름이 아니어야 하며, 비어 있지 않은 `type`이 있는 frontmatter가 있어야 합니다(OKF v0.3 §3.2). 나머지는 모두 건너뜁니다. 번들은 모든 `.md` 파일의 frontmatter가 YAML 매핑으로 파싱되고 예약된 파일이 자기 규칙을 따르면 적합합니다(OKF v0.3 §11). frontmatter가 없는 미마이그레이션 페이지는 두 조건을 모두 통과합니다.

같은 규칙 덕분에 `README.md`나 에이전트 지침 파일을 frontmatter 없이 번들 안에 둘 수 있습니다.

## 우리가 한 일

명세는 페이지에 `type`이 없어도 된다고 합니다. 우리 규칙은 그렇지 않았습니다. 마이그레이션이 끝나면 모든 페이지에 `type`, `title`, `description`이 있어야 했습니다. 마이그레이션 중에는 두 가지가 동시에 필요했으므로, 검사 도구가 백로그 파일을 읽어 그 안에 적힌 페이지를 면제했습니다.

```
for page in bundle.markdown_files():
    if page.path matches any line in backlog:
        continue                      # allowed to lack frontmatter until migrated
    require(page.frontmatter, "type", "title", "description")
    require(page is linked from an index.md)
```

두 가지 세부 사항이 중요했습니다.

**작업 중인 곳을 위한 와일드카드 줄.** 참조 카드 약 1,000장의 모음은 우리가 마이그레이션하는 동안 병렬로 도는 다른 작업이 계속 늘리고 있었습니다. 카드를 하나씩 나열하면 그 작업들과 경합했을 것입니다. 대신 패턴 줄 하나를 허용했습니다.

```
reference-cards/cards/*.md
```

이 줄과 일치하는 카드는 `type` 없이도 통과했습니다. 모든 카드에 `type`이 생기자 그 줄을 지웠고, 카드는 같은 날부터 전체 검사의 대상이 되었습니다.

**도피로를 없앴습니다.** 백로그가 0이 되었을 때 백로그 파일, 그것을 읽는 코드, 페이지를 백로그에서 꺼내는 보조 명령을 지웠습니다. 마이그레이션보다 오래 남은 백로그는 새 페이지가 규칙을 피해 들어가는 곳이 됩니다. 코드가 없으면 frontmatter가 없는 새 페이지는 검사에서 실패합니다.

## 든 비용과, 하지 말아야 할 때

- **마이그레이션하지 않은 페이지는 OKF 소비자에게 보이지 않습니다.** 번들을 OKF로 읽는 에이전트나 도구는 그 페이지를 개념으로 보지 않으며, 옮기기 전까지는 인덱스로도 찾지 못합니다. 엿새 동안의 마이그레이션 중에 인덱스는 불완전했습니다. 소비자가 지금 전체를 필요로 한다면, 번들을 소비자에게 가리키기 전에 마이그레이션하십시오.
- **유효성 검사 도구가 경고합니다.** 유효성 검사 도구는 `type`이 없는 `.md` 파일에 대해 경고해야 하므로(SHOULD, OKF v0.3 §3.2), 끝낼 때까지 마이그레이션하지 않은 페이지마다 경고가 하나씩 나올 것입니다. 앞으로도 frontmatter를 받지 않을 파일은 이유와 함께 별도의 표에 두는 것이 맞습니다. [제외에는 이유가 필요합니다](exclusions-need-reasons.md)를 참고하십시오.
- **와일드카드는 남은 파일을 가립니다.** 패턴 줄은 면제할 생각이 없던 파일까지 면제합니다. 활발하게 바뀌는 폴더에만 쓰고, 그 폴더가 끝나면 곧바로 지우십시오.

## 근거

`experienced`입니다. 여러 디렉터리에 걸쳐 참조 카드를 포함해 약 1,400개 페이지로 엿새 동안 섞인 번들을 운영했고, 변경할 때마다 검사 도구가 돌았습니다. `type`이 없는 파일의 동작은 명세에 적혀 있으며(OKF v0.3 §3.2, §11), 우리 경험도 그와 일치했습니다. 마이그레이션 자체는 [디렉터리 하나씩 마이그레이션하기](migrate-one-directory-at-a-time.md)에 있습니다.
