---
type: Pitfall
title: 업그레이드 두 번에 호환성이 손상되는 변경 네 건
description: v0.1에서 v0.3까지 OKF 명세에는 호환성이 손상되는 변경이 업그레이드마다 두 건씩, 모두 네 건 있었습니다. 1.0 이전에는 허용되는 일이므로, frontmatter는 지금까지 바뀌지 않은 키로 한정하고 따르는 버전을 고정하세요.
tags: [versions, breaking-changes, adoption]
x-okfbp-nav-title: "호환성 손상 변경 네 건"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/four-breaking-changes-in-two-upgrades.md
x-okfbp-source-sha256: "a17f01cb85c1045942a10b8d0c2585c221c986a99c4ed84802451a1dd0c2d0e2"
---

# 업그레이드 두 번에 호환성이 손상되는 변경 네 건

OKF는 아직 1.0 전이고, v0.1에서 v0.3까지 오는 동안 업그레이드할 때마다 호환성이 두 가지씩 깨졌습니다. 지금 도입한다면 다음 변경에 대비해, frontmatter는 지금까지 바뀌지 않은 키로 한정하고 어느 버전의 어느 시점 텍스트를 따르는지 기록해 두세요.

## 있었던 일

![OKF는 1.0 이전의 업그레이드 두 번에서, 업그레이드마다 두 건씩 모두 네 건의 호환성이 손상되는 변경을 했습니다.](okf-version-timeline.svg)

호환성이 손상되는 변경은 명세의 변경 목록에 직접 적혀 있습니다. v0.1에서 v0.2로 갈 때의 변경은 다음과 같습니다(OKF v0.3 Appendix B.1).

1. **`generated.at`이 `timestamp`를 대체했습니다**. `generated`가 없으면 소비자는 옛 `timestamp`를 대신 읽어도 됩니다.

   ```yaml
   # v0.1
   timestamp: "<when the content last changed>"
   # v0.2 and later
   generated: { by: writer-agent/1.0, at: "<when the content last changed>" }
   ```

2. **frontmatter의 `sources`가 본문의 `# Citations` 목록을 대체했습니다**. 소비자는 옛 `# Citations` 절을 여전히 파싱해도 됩니다.

v0.2에서 v0.3으로 갈 때의 변경은 다음과 같습니다(OKF v0.3 §13.1).

3. **`/`로 시작하지 않는 경로 필드는 그 필드가 있는 파일의 디렉터리를 기준으로 해석됩니다**. v0.2의 예제처럼 `/` 없이 번들 루트 기준으로 쓴 경로는 이제 그렇게 해석되지 않습니다. 0.2 이하를 선언했거나 버전을 선언하지 않은 번들에서는, 소비자가 대체 수단으로 번들 루트 기준 해석을 시도해도 됩니다(OKF v0.3 §6.2).

   ```yaml
   # in the file guides/deploy.md
   superseded_by: guides/deploy-v2.md     # v0.2 reading: from the bundle root
                                          # v0.3 reading: guides/guides/deploy-v2.md
   superseded_by: deploy-v2.md            # v0.3: from this file's directory
   superseded_by: /guides/deploy-v2.md    # both versions: a leading / means the bundle root
   ```

4. **trust tier는 현재 유효한 검증만으로 정해집니다**. `verified` 이벤트는 그 시각이 `generated.at`과 같거나 그 뒤일 때만 유효합니다(OKF v0.3 §5.3). 사람이 검토한 뒤에 수정된 페이지는 사람이 검토한 등급을 잃으며, 이 변경에는 대체 수단이 없습니다.

v0.3에서는 `superseded_by`, `title`, `description`, 번들 루트 인덱스의 `license`가 추가되었고, `x-` 확장 키에 관한 규칙도 생겼습니다(OKF v0.3 §13.3). 타임스탬프 형식, 링크와 경로의 해석 방식을 비롯한 여러 규칙도 호환성을 깨지 않는 범위에서 명확해졌습니다(OKF v0.3 §13.2).

이 중 어느 것도 규칙 위반은 아닙니다. 1.0 이전에는 변경 사항 절에 모든 변경을 나열하기만 하면, 마이너 버전에 호환성이 손상되는 변경이 있어도 됩니다(OKF v0.3 §12). 명세는 1.0이 언제 나올지, 1.0에서 무엇을 요구할지 밝히지 않습니다.

## 대응

번들 중 일부는 v0.2 기준으로 쓰여 있었고, 이를 v0.3으로 옮겼습니다.

- **버전을 고정했습니다**. 각 번들의 루트 `index.md`에 `okf_version: "0.3"`을 선언하고, 값이 다르면 검사 도구가 실패하게 했습니다. 그래서 값을 올리려면 일부러 변경해야 합니다.
- **손으로 쓰는 frontmatter를 키 세 개로 한정했습니다**. 사람과 에이전트가 손으로 쓰는 페이지에는 `type`, `title`, `description`만 둡니다. 호환성이 손상된 네 가지 변경은 모두 이 키들과 관계가 없었으므로, 버전이 바뀌어도 이런 페이지는 고칠 필요가 없었습니다. 반면 추적성 도구가 쓰는 페이지에는 `generated`와 `sources`도 있어서 변경의 영향을 받을 수 있었습니다.
- **업그레이드할 때마다 어휘를 다시 읽습니다**. 버전이 올라가면 새 텍스트와 대조해 타입 목록과 필수 키를 검토합니다.
- **버전 번호뿐 아니라 커밋도 기록합니다**. v0.3에서 초안 표시가 빠진 날, MUST와 SHOULD 같은 키워드를 정의하는 문장도 텍스트에서 빠졌습니다. 명세에 따르면, 버전이 릴리스된 뒤에 규범적 텍스트를 바꾸려면 새 버전이 필요합니다(OKF v0.3 §12). 이 수정이 규범적 텍스트의 변경에 해당하는지는 명세에 나와 있지 않았는데, 읽은 커밋을 기록해 두면 나중에라도 이 질문에 답할 수 있습니다.

```yaml
# bundle-root index.md
---
okf_version: "0.3"
title: Operations handbook
description: How our services are deployed, monitored and recovered.
---
```

## 비용과 덜 중요한 경우

이렇게 변경이 잦았던 것도 처음에 도입하지 않기로 한 이유 중 하나였습니다. 형식을 따르는 비용은 바로 들었지만, 이점은 측정으로 확인되기 전이었습니다([도입하기 전에 측정하기](../adopt/measure-before-you-adopt.md) 참고). 업그레이드할 때마다 어휘와 검사 도구, 그리고 경로 필드나 검증을 쓰는 모든 페이지를 검토하는 비용이 듭니다.

페이지에 `type`, `title`, `description`만 썼다면 네 가지 변경 중 어느 것에도 영향을 받지 않았을 것입니다. 변경은 `sources`, 경로 필드, trust tier에 몰려 있었습니다. 이런 요소를 많이 쓸수록 업그레이드할 때마다 드는 비용이 커집니다.

## 근거

근거 수준은 `experienced`(경험)이며, 실제로 번들을 v0.2에서 v0.3으로 옮긴 일에 근거합니다. 네 가지 변경의 목록은 직접 집계한 것이 아니라 명세의 변경 사항 절(OKF v0.3 Appendix B.1과 §13.1)에서 가져왔습니다. v0.3의 날짜는 명세 리포지토리의 공개 커밋 이력에서 확인했습니다.

v0.2에서 v0.3으로의 변경이 영향을 줄 수 있는 페이지 수는 측정했습니다. 페이지 약 4,200개에서, 앞에 `/`가 없는 경로 필드를 쓰거나 `verified` 이벤트가 있는 페이지를 한 번 집계했습니다. 약 830개(20%)가 해당했고, 거의 모두 추적성 도구가 쓰는 번들 두 개에 있었습니다. 약 500개(12%)는 `type`, `title`, `description`, `tags` 밖의 명세 키를 쓰지 않았습니다. 지금 번들 루트 기준으로만 해석되는 상대 경로는 하나도 없으므로, v0.2 방식으로 읽어야 하는 경로는 남아 있지 않습니다. 이 수치는 업그레이드 뒤에 집계한, 영향을 받을 수 있는 페이지의 수이며, 당시 실제로 고쳐야 했던 페이지가 몇 개였는지는 재구성하지 않았습니다. 확인한 업그레이드 커밋 하나에서 바뀐 파일은 6개였고, 그중 페이지는 하나였습니다.
