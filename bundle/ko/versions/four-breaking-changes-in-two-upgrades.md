---
type: Pitfall
title: 두 번의 업그레이드에 네 번의 호환성 손상 변경
description: v0.1에서 v0.3까지 OKF 명세에는 호환성이 손상되는 변경이 네 번, 업그레이드마다 두 번씩 있었습니다. 1.0 이전에는 허용되는 일이므로, frontmatter는 계속 안정적이었던 키로 한정하고 목표로 삼는 버전을 고정하십시오.
tags: [versions, breaking-changes, adoption]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/four-breaking-changes-in-two-upgrades.md
x-okfbp-source-sha256: "0f476f4e85b88b4e626a5ed1cf8312125ddcf5bb9860caeefa0562cc66766d6f"
---

# 두 번의 업그레이드에 네 번의 호환성 손상 변경

OKF는 아직 1.0이 아닙니다. v0.1에서 v0.3까지 오는 동안 업그레이드마다 두 가지가 깨졌습니다. 지금 도입한다면 다음 변경에 대비하십시오. frontmatter는 움직이지 않은 키로 한정하고, 어느 버전의 어느 텍스트를 따르는지 기록하십시오.

## 있었던 일

![OKF는 1.0 이전에 두 번의 업그레이드에서 호환성이 손상되는 변경을 네 번, 업그레이드마다 두 번씩 했습니다.](okf-version-timeline.svg)

호환성이 손상되는 변경은 명세 자체의 변경 목록에 이름이 올라 있습니다. v0.1에서 v0.2로 갈 때입니다(OKF v0.3 Appendix B.1).

1. **`generated.at`이 `timestamp`를 대체했습니다.** 소비자는 `generated`가 없을 때 옛 `timestamp`로 대체해도 됩니다.

   ```yaml
   # v0.1
   timestamp: "<when the content last changed>"
   # v0.2 and later
   generated: { by: writer-agent/1.0, at: "<when the content last changed>" }
   ```

2. **frontmatter의 `sources`가 본문의 `# Citations` 목록을 대체했습니다.** 소비자는 옛 `# Citations` 절을 여전히 파싱해도 됩니다.

v0.2에서 v0.3으로 갈 때입니다(OKF v0.3 §13.1).

3. **`/`로 시작하지 않는 경로 필드는 그것이 든 파일의 디렉터리에서 해석됩니다.** v0.2 예제처럼 번들 루트 기준으로 쓴 맨 경로는 더는 해석되지 않습니다. 0.2 이하를 선언했거나 버전을 선언하지 않은 번들에서는 소비자가 대체 수단으로 번들 루트를 시도해도 됩니다(OKF v0.3 §6.2).

   ```yaml
   # in the file guides/deploy.md
   superseded_by: guides/deploy-v2.md     # v0.2 reading: from the bundle root
                                          # v0.3 reading: guides/guides/deploy-v2.md
   superseded_by: deploy-v2.md            # v0.3: from this file's directory
   superseded_by: /guides/deploy-v2.md    # both versions: a leading / means the bundle root
   ```

4. **trust tier는 현재 유효한 검증에서만 나옵니다.** `verified` 이벤트는 그 시각이 `generated.at`과 같거나 늦을 때만 유효하게 칩니다(OKF v0.3 §5.3). 사람이 검토한 뒤에 수정된 페이지는 사람이 검토한 것에서 내려갑니다. 대체 수단은 없습니다.

v0.3은 `superseded_by`, `title`, `description`, 번들 루트 인덱스의 `license`, 그리고 `x-` 확장 키의 규칙도 추가했습니다(OKF v0.3 §13.3). 타임스탬프 형식과 링크, 경로가 어떻게 해석되는지를 포함해 여러 규칙을 호환성을 깨지 않고 명확히 했습니다(OKF v0.3 §13.2).

이 중 어느 것도 규칙을 어긴 것이 아닙니다. 1.0 이전에는 변경 절에 모든 변경이 나열되어 있는 한 마이너 버전에 호환성이 손상되는 변경이 있어도 됩니다(OKF v0.3 §12). 명세는 1.0이 언제 오는지, 무엇을 요구하는지는 밝히지 않습니다.

## 한 일

우리 번들 중 일부는 v0.2로 쓰여 있었고, 이를 v0.3으로 옮겼습니다.

- **버전을 고정했습니다.** 각 번들의 루트 `index.md`가 `okf_version: "0.3"`을 선언하고, 값이 다르면 검사 도구가 실패합니다. 값을 올리는 것은 의도적인 변경입니다.
- **frontmatter를 키 세 개로 한정했습니다.** 페이지는 `type`, `title`, `description`을 가집니다. 호환성이 손상된 네 가지 변경 중 어느 것도 이 키들을 건드리지 않았으므로, 대부분의 페이지는 버전이 바뀔 때 수정할 필요가 없었습니다.
- **업그레이드할 때마다 어휘를 다시 읽습니다.** 버전이 올라가면 새 텍스트에 비추어 타입 목록과 필수 키를 검토합니다.
- **버전 번호만이 아니라 커밋도 기록합니다.** v0.3이 초안 표시를 뗀 날, MUST와 SHOULD 같은 키워드를 정의하는 문장도 텍스트에서 빠졌습니다. 명세는 버전이 릴리스된 뒤에는 규범적 텍스트의 변경에 새 버전이 필요하다고 말합니다(OKF v0.3 §12). 이 수정이 거기에 해당하는지는 설명되어 있지 않았습니다. 읽은 커밋을 기록해 두면 나중에 그 질문에 답할 수 있습니다.

```yaml
# bundle-root index.md
---
okf_version: "0.3"
title: Operations handbook
description: How our services are deployed, monitored and recovered.
---
```

## 비용, 그리고 덜 중요한 때

이런 잦은 변경은 처음에 도입하지 않기로 결정한 이유 중 하나였습니다. 형식을 따르는 비용이 측정된 이점보다 먼저 왔습니다([도입하기 전에 측정하기](../adopt/measure-before-you-adopt.md) 참고). 업그레이드할 때마다 어휘, 검사 도구, 경로 필드나 검증을 쓰는 모든 페이지를 검토하는 비용이 듭니다.

페이지가 `type`, `title`, `description`만 쓴다면 네 가지 변경은 어느 것도 영향을 주지 않았을 것입니다. 변경은 `sources`, 경로 필드, trust tier에 걸렸습니다. 이것들을 많이 쓸수록 업그레이드마다 비용이 커집니다.

## 어떻게 알았나

`experienced`입니다. 우리 번들을 직접 v0.2에서 v0.3으로 옮겼습니다. 네 가지 변경의 목록은 우리가 센 것이 아니라 명세의 변경 절(OKF v0.3 Appendix B.1과 §13.1)에서 가져왔습니다. v0.3의 날짜는 명세 리포지토리의 공개 커밋 이력에서 가져왔습니다.
