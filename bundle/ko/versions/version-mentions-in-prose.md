---
type: Pitfall
title: 업그레이드하면 본문에 적은 버전 번호가 오래된 것이 됩니다
description: 번들을 OKF v0.2에서 v0.3으로 옮긴 뒤에도, 한 페이지의 본문에는 문서가 v0.2를 따른다는 문장이 그대로 남아 있었습니다. okf_version을 올리는 변경에서 본문에 적힌 버전도 함께 검색하세요.
tags: [versions, prose, upgrades]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/version-mentions-in-prose.md
x-okfbp-source-sha256: "a411500e5fba9ac5214b08f38e98dd2e1ae2e9e7d25be75faa9cdf5f351ef569"
---

# 업그레이드하면 본문에 적은 버전 번호가 오래된 것이 됩니다

`okf_version`을 올리면 바뀌는 것은 키 하나뿐입니다. 다른 곳에서 버전을 언급한 문장은 함께 바뀌지 않습니다. 같은 변경에서 그런 문장을 찾아 고치세요.

## 있었던 일

번들 하나를 OKF v0.2에서 v0.3으로 옮겼습니다. 같은 작업에서 번들을 관리하는 도구도 마이너 버전을 여러 단계 건너뛰어 올렸습니다. frontmatter와 번들 루트의 `okf_version`은 업그레이드 과정에서 갱신되었습니다.

번들에는 프로젝트가 의존하는 라이선스와 약관을 검토한 페이지가 있었고, 그 본문에는 "Documents use OKF (Open Knowledge Format v0.2)."라고 적혀 있었습니다. 업그레이드는 이 문장을 바꾸지 않았습니다. 따로 고쳐야 했고, 고치지 않았다면 그 페이지를 읽는 사람은 잘못된 버전을 안내받았을 것입니다.

## 대응

버전을 올리는 커밋에서, 문서가 어느 OKF 버전을 따르는지 적은 페이지도 모두 함께 고칩니다.

커밋하기 전에 번들의 Markdown 본문에서 버전 표기를 검색하면 이런 페이지를 찾을 수 있습니다.

```text
$ grep -rniE 'OKF[^0-9]{0,40}v?0\.[0-9]+' --include='*.md' .
legal/license-review.md:14: Documents use OKF (Open Knowledge Format v0.2).
index.md:2: okf_version: "0.3"
```

두 번째로 걸린 줄은 키 자체이므로 예상대로입니다. 나머지는 모두 읽어 보세요. 대개는 고쳐야 하는 문장입니다.

가능하면 버전은 한 곳에만 적고, 다른 곳에서는 그곳을 가리키세요. 번들 루트 `index.md`의 `okf_version`이 바로 그 한 곳입니다(OKF v0.3 §8.1). "문서는 번들 루트 인덱스에 선언된 OKF 버전을 따른다" 같은 문장은 버전이 바뀌어도 틀려지지 않습니다.

## 비용과 해당하지 않는 경우

검색은 몇 초면 끝납니다. 위 패턴은 "OKF v0.2", "OKF 0.2", "OKF (Open Knowledge Format v0.2)"를 대소문자 구분 없이 찾습니다. 약어 없이 "Open Knowledge Format v0.2"라고만 적은 경우는 놓치므로, 전체 이름만 쓰는 페이지가 있다면 패턴을 하나 더 추가하세요. 근처에 이름 없이 버전만 적은 경우, 예를 들어 "0.2 규칙"도 찾지 못합니다.

본문에 버전을 전혀 적지 않는 페이지라면 찾을 것이 없습니다. 한편 도구 버전이나 API 버전처럼, 정식 값이 다른 곳에 있는데 본문에 적어 둔 버전 번호라면 무엇이든 같은 함정에 빠집니다.

업그레이드 과정 전반은 [업그레이드 두 번에 호환성이 손상되는 변경 네 건](four-breaking-changes-in-two-upgrades.md)과 [새 도구 버전은 자기 번들에서 통과할 때만 받기](gate-upgrades-on-your-own-bundle.md)를 참고하세요.

## 근거

근거 수준은 `experienced`(경험)입니다. 번들 하나를 v0.2에서 v0.3으로 업그레이드하는 동안 한 번 겪었습니다.
