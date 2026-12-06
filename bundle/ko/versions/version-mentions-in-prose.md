---
type: Pitfall
title: 업그레이드하면 본문에 적은 버전 번호가 오래된 것이 됩니다
description: 번들을 OKF v0.2에서 v0.3으로 옮겼을 때, 한 페이지는 본문에 문서가 v0.2를 쓴다고 계속 적고 있었습니다. okf_version을 올리는 같은 변경에서 본문의 버전 언급을 검색하십시오.
tags: [versions, prose, upgrades]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/version-mentions-in-prose.md
x-okfbp-source-sha256: "a411500e5fba9ac5214b08f38e98dd2e1ae2e9e7d25be75faa9cdf5f351ef569"
---

# 업그레이드하면 본문에 적은 버전 번호가 오래된 것이 됩니다

`okf_version`을 올리면 키 하나가 갱신됩니다. 다른 곳에서 버전을 말하는 문장은 따라서 갱신되지 않습니다. 같은 변경에서 그 문장들을 찾으십시오.

## 있었던 일

우리 번들 하나를 OKF v0.2에서 v0.3으로 옮겼습니다. 그것을 관리하는 도구도 같은 단계에서 마이너 버전을 여러 개 건너뛰었습니다. frontmatter와 번들 루트의 `okf_version`은 업그레이드가 갱신했습니다.

번들의 한 페이지, 프로젝트가 의존하는 라이선스와 약관을 검토한 글은 본문에 "Documents use OKF (Open Knowledge Format v0.2)."라고 적고 있었습니다. 업그레이드는 이 문장을 건드리지 않았습니다. 별도의 수정이 필요했고, 그렇지 않았다면 그 페이지의 독자는 잘못된 버전을 안내받았을 것입니다.

## 한 일

버전을 올리는 커밋에서, 문서가 어느 OKF 버전을 쓰는지 말하는 모든 페이지도 함께 바꿉니다.

찾으려면 커밋하기 전에 번들의 Markdown에서 본문의 버전을 검색하십시오.

```text
$ grep -rniE 'OKF[^0-9]{0,40}v?0\.[0-9]+' --include='*.md' .
legal/license-review.md:14: Documents use OKF (Open Knowledge Format v0.2).
index.md:2: okf_version: "0.3"
```

두 번째 일치는 키 자체이며 예상한 것입니다. 나머지 일치는 모두 읽어 보고, 대개는 바꿔야 하는 문장입니다.

가능하면 버전을 한 곳에만 적고 거기를 가리키십시오. 번들 루트 `index.md`가 `okf_version`으로 이를 선언합니다(OKF v0.3 §8.1). "문서는 번들 루트 인덱스에 선언된 OKF 버전을 쓴다" 같은 문장은 오래된 것이 되지 않습니다.

## 비용, 그리고 해당하지 않을 때

검색은 몇 초면 끝납니다. 위의 패턴은 "OKF v0.2", "OKF 0.2", "OKF (Open Knowledge Format v0.2)"를 대소문자 구분 없이 잡아냅니다. 약어 없이 "Open Knowledge Format v0.2"로만 적은 것은 놓치므로, 페이지가 전체 이름만 쓴다면 두 번째 패턴을 추가하십시오. 이름이 근처에 없이 버전만 말한 경우, 예컨대 "0.2 규칙"은 잡지 못합니다.

페이지가 본문에 버전을 전혀 적지 않는다면 찾을 것이 없습니다. 도구의 버전이나 API의 버전처럼 본문에 적은 모든 버전 번호에도, 다른 무엇이 권위 있는 값을 가지고 있는 한 같은 함정이 적용됩니다.

더 넓은 업그레이드 과정은 [두 번의 업그레이드에 네 번의 호환성 손상 변경](four-breaking-changes-in-two-upgrades.md)과 [새 도구 버전은 자기 번들에서 통과할 때만 받기](gate-upgrades-on-your-own-bundle.md)를 참고하십시오.

## 어떻게 알았나

`experienced`입니다. 한 번들에서 v0.2에서 v0.3으로 업그레이드하는 동안 한 번 일어났습니다.
