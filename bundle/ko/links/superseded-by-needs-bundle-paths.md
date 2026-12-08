---
type: Pitfall
title: superseded_by는 리포지토리가 아니라 페이지 기준 상대 경로로 쓰세요
description: superseded_by를 리포지토리 루트 기준 경로로 썼더니 OKF 도구가 페이지가 있는 디렉터리를 기준으로 해석해 후속 페이지를 찾지 못했습니다. 경로는 페이지 기준 상대 경로로 쓰거나, 맨 앞에 슬래시를 붙여 번들 루트 기준으로 쓰세요.
tags: [links, lifecycle, paths]
x-okfbp-nav-title: "superseded_by의 경로"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/superseded-by-needs-bundle-paths.md
x-okfbp-source-sha256: "1cbdbe4c178e7cb79837fa2efb41b66a00c27a44eb9658aaa35ad7112de0a9aa"
---

# superseded_by는 리포지토리가 아니라 페이지 기준 상대 경로로 쓰세요

`superseded_by`는 경로이므로, 명세에 따라 번들 안의 다른 경로와 똑같이 해석됩니다. 리포지토리 루트부터 쓴 경로는 리포지토리를 둘러보는 사람에게는 맞아 보여도 OKF 도구에서는 아무것도 가리키지 않습니다.

## 있었던 일

의사 결정 기록은 더 큰 리포지토리 안의 한 폴더에 있고, 그 폴더가 번들 하나를 이룹니다. 결정이 교체되면 이전 기록에 `status: deprecated`를 표시하고 `superseded_by`가 새 기록을 가리키게 했습니다. 리포지토리 루트에서 입력하듯이 경로를 썼습니다.

```yaml
---
type: Decision
title: Cache every response for five minutes
status: deprecated
superseded_by: docs/decisions/0042-cache-by-route.md   # from the repository root
---
```

[명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)는 `superseded_by`를 경로 필드로 정하며(OKF v0.3 §6.2), 번들 안의 모든 경로를 같은 방식으로 해석합니다. 스킴이 있는 값은 절대 URL이고, `/`로 시작하는 값은 번들 루트에서, 그 밖의 값은 그 값이 들어 있는 파일의 디렉터리를 기준으로 해석합니다(OKF v0.3 §6). 이 값에는 맨 앞의 슬래시가 없었으므로 도구는 `docs/decisions/docs/decisions/0042-cache-by-route.md`를 찾았습니다.

명세에는 오래된 번들을 위한 대체 규칙이 있습니다. 번들이 `okf_version`을 0.2 이하로 선언했거나 버전을 선언하지 않았다면, 소비자는 이런 값을 번들 루트 기준으로 시도해 볼 수 있습니다(OKF v0.3 §6.2). 하지만 이 규칙으로도 이 경우는 해결되지 않습니다. 대체 규칙은 리포지토리 루트가 아니라 번들 루트에서 시작하므로, 역시 `docs/decisions/docs/decisions/0042-cache-by-route.md`를 찾습니다. 실제로 번들의 `okf_version`을 `"0.2"`로 바꿔 보니 유효성 검사 도구는 같은 경고를 냈습니다. 접두사 없는 경로를 파일의 디렉터리 기준으로 해석하게 된 것은 v0.2에서 v0.3으로 넘어가며 생긴 호환성이 손상되는 변경 두 가지 가운데 하나지만(OKF v0.3 §13.1), 이 실수는 그 변경 이전부터 있었습니다.

공식 유효성 검사 도구를 번들에 돌리다가 이 문제를 발견했습니다. 번들 14개에서 오류는 없었지만 후속 페이지가 존재하지 않는다는 경고가 10건 나왔고, 10건 모두 이 실수였습니다. 의사 결정 기록 번들에는 기록이 약 210개, `superseded_by` 값이 11개 있었습니다. 11개 중 10개가 리포지토리 루트 기준으로 쓰여 있었고, 페이지 기준 상대 경로로 쓴 하나만 도구가 따라갈 수 있었습니다. 10개 가운데 9개는 리포지토리 루트 기준으로 읽으면 실제로 있는 파일을 가리켰고, 그중 하나는 이웃 번들의 페이지였습니다. 나머지 하나는 두 번째 문제를 숨기고 있었습니다. 그 경로가 가리키던 기록이 그 파일 이름으로는 존재한 적이 없었던 것입니다. 후속 기록의 이름은 달랐는데, 깨진 포인터를 아무도 알아채지 못했습니다.

## 대응

각 값을 페이지 기준 상대 경로로 고쳐 썼습니다.

```yaml
---
type: Decision
title: Cache every response for five minutes
status: deprecated
superseded_by: 0042-cache-by-route.md
---
```

`/decisions/0042-cache-by-route.md`(번들 루트 기준)도 유효합니다. 소비자는 두 형식을 모두 해석해야 합니다(OKF v0.3 §6).

그다음 작성 가이드에 안내를 덧붙이는 대신, 직접 만든 검사 도구가 이를 실패로 처리하고 메시지에 수정 방법을 담도록 했습니다.

```text
decisions/0014-cache-everything.md: superseded_by docs/decisions/0042-cache-by-route.md does not exist.
Write it relative to this page: `0042-cache-by-route.md` (OKF v0.3 §6.2)
```

검사 도구는 값을 리포지토리 루트 기준으로도 찾아봅니다. 그곳에 파일이 있으면 써야 할 상대 경로를 출력합니다. 어디에도 없으면 후속 페이지의 경로를 페이지 기준 상대 경로나 번들 루트 기준으로 쓰라고 알려 줍니다. 잘못된 형식을 안내하던 의사 결정 기록 템플릿의 주석도 고쳤습니다.

### 결정의 일부만 교체될 때

명세에서 `superseded_by`는 경로 하나만 담고, `status`가 `deprecated`일 때만 의미가 있습니다(OKF v0.3 §5.4). 결정이 일부만 교체된 기록은 여전히 유효합니다. 그 기록의 상태는 그대로 두고, 설명과 본문에서 어느 부분이 유효한지 밝힙니다.

```yaml
description: Responses are cached per route. Decision 1 is replaced by 0058-cache-per-tenant.md; decisions 2 and 3 stand.
```

통째로 교체된 기록에는 `status: deprecated`와 `superseded_by`를 둡니다. 기록을 지우지 않으므로 결정의 이력을 계속 읽을 수 있고, 옛 참조도 끊기지 않고 어딘가로 이어집니다.

## 비용과 적용하지 말아야 할 경우

고친 것은 몇 줄뿐이었습니다. 검사 비용은 deprecated 페이지마다 경로 조회 한 번입니다.

번들이 리포지토리 전체라면 리포지토리 루트와 번들 루트가 같으므로, 맨 앞에 `/`를 붙이면 OKF 도구도 올바르게 해석하는 루트 기준 경로가 됩니다. 문제는 슬래시 없이 루트 기준 경로를 쓰는 경우입니다.

## 근거

근거 수준은 `measured`(측정)이며, 번들 한 벌에서 측정했습니다. 고치기 전과 고친 뒤의 리포지토리에 공식 v0.3 유효성 검사 도구를 다시 돌렸습니다. 두 번 모두 번들 14개에 오류 0건이었고, 경고는 고치기 전 10건, 고친 뒤 0건이었습니다. 이어서 의사 결정 기록의 `superseded_by` 값을 모두 읽고, 페이지 기준과 리포지토리 루트 기준의 두 방식으로 해석해 위의 내역을 얻었습니다(값 11개, 그중 루트 기준으로 쓴 것 10개, 그 10개 중 루트 기준으로 해석되는 것 9개, 어느 쪽으로도 해석되지 않는 것 1개). 수정 결과와 대체 규칙을 확인하려고 번들 사본에 루트 기준 값 하나를 되돌려 넣었습니다. 자체 검사 도구는 써야 할 상대 경로를 알려 주며 실패했고, 유효성 검사 도구는 경고를 냈으며, `okf_version`을 0.2로 선언해도 경고는 사라지지 않았습니다. 이 검사들은 매번 같은 결과가 나오는 검사이며, 각각 한 번씩 돌렸습니다. 루트 기준 값의 비율은 이 팀의 수치입니다. 늘 페이지 기준으로 경로를 쓰는 팀에서는 하나도 나오지 않을 것입니다.
