---
type: Pitfall
title: 범용 도구는 확장 키를 무시합니다
description: "범용 OKF 도구는 x- 키를 보존하지만 관계로 읽지는 않으므로, frontmatter에만 저장한 링크는 뷰어와 그래프 도구에 보이지 않습니다. 같은 관계를 본문에 일반 Markdown 링크로 생성해 두세요."
tags: [extensions, links, interoperability]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /limits/generic-tools-ignore-your-extensions.md
x-okfbp-source-sha256: "77f489cfe620f80fb681676f12807dff0b4e9f30f7b6c24471cc7ebd51c4bec4"
---

# 범용 도구는 확장 키를 무시합니다

관계를 확장 키에 저장하면 다른 모든 OKF 도구에는 페이지들이 서로 연결되지 않은 것으로 보입니다. 명세가 다른 도구에 요구하는 것은 여러분의 키를 보존하는 것까지이고, 이해하는 것은 아닙니다. 관계를 본문에도 적되, 도구가 생성하는 일반 Markdown 링크로 적으세요.

이 페이지는 명세와 우리가 내린 설계 결정에서 끌어낸 논증입니다. 범용 도구마다 우리 번들에 실행해서 간선을 놓치는지 확인하지는 않았습니다.

## 명세가 약속하는 것과 약속하지 않는 것

[명세](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)는 `x-` 접두사를 생산자용으로 예약합니다. 앞으로의 버전은 `x-`로 시작하는 키를 정의하지 않으며, 생산자는 키 이름을 `x-<producer>-<name>` 형태로 짓도록 되어 있습니다 (OKF v0.3 §4.1). 소비자는 알 수 없는 키를 거부해서는 안 되고, 기존 파일을 수정하는 생산자는 그 키를 보존해야 합니다 (OKF v0.3 §4.1, §11).

이것은 데이터를 안전하게 운반한다는 약속이지, 해석한다는 약속이 아닙니다. 번들 그래프는 번들 안의 개념으로 가는 링크와, `resource`, `sources[].resource`, `superseded_by`처럼 이름이 정해진 경로 필드가 주는 간선으로 정의됩니다 (OKF v0.3 §6.2, §6.4). 확장 키는 여기에 속하지 않습니다. 링크는 타입이 없고 (OKF v0.3 §2), 타입이 있는 관계는 검토했으나 보류된 항목으로 올라 있습니다 (OKF v0.3 §12.2).

## 우리에게 어떤 일이 있었나

우리의 추적성 도구는 설계가 요구사항에서 도출되고 테스트가 그 설계를 검증한다는 사실을 기록합니다. 이 관계에는 타입이 있는데 본문의 링크에는 타입을 담을 수 없으므로, 도구는 이를 확장 키에 보관합니다.

```yaml
---
type: Design
title: Order export module
description: Which module writes the nightly order export, and which requirements it serves.
x-acme-id: DES-0007
x-acme-relations:
  - relation: derived-from
    target: REQ-0012
  - relation: derived-from
    target: REQ-0014
---
```

이 번들을 읽는 범용 뷰어는 `DES-0007`을 간선 없이 그립니다. 페이지에서 페이지로 링크를 따라가는 에이전트는 요구사항에 끝내 도달하지 못합니다. 정보는 파일 안에 있지만, 볼 수 있는 것은 우리 도구뿐입니다.

## 우리가 한 일: 링크를 본문에 생성하기

도구는 같은 관계를 본문 끝에, 두 개의 마커 사이에, 상대 경로를 쓴 일반 Markdown 링크로 적습니다.

```markdown
<!-- acme-generated-links: start -->
## Related pages

- Derives from: [REQ-0012 Export runs nightly](../requirements/REQ-0012.md)
- Derives from: [REQ-0014 Export is idempotent](../requirements/REQ-0014.md)
- Verified by: [TEST-0031 Export twice, compare](../tests/TEST-0031.md)
<!-- acme-generated-links: end -->
```

다음 세 가지 규칙으로 안전하게 유지합니다.

1. **원본은 frontmatter이고, 블록은 출력입니다.** 사람과 에이전트는 마커 사이를 편집하지 않습니다. 도구가 빌드할 때마다 확장 키에서 블록을 다시 씁니다.
2. **블록은 페이지의 핑거프린트에서 제외합니다.** 블록을 다시 생성했다는 이유로 페이지가 바뀐 것처럼 보이면 안 되고, 그 때문에 의존하는 페이지가 검토 대상으로 돌아가서도 안 됩니다. [정규화한 내용으로 핑거프린트 만들기](../extensions/fingerprint-normalized-content.md)를 참고하세요.
3. **블록은 명세가 정한 링크 형식을 씁니다.** 페이지 기준 상대 경로를 쓴 `[text](target)` 형식입니다 (OKF v0.3 §6, §6.1). `[[wikilink]]`는 명세상 링크가 아니므로 도움이 되지 않습니다.

관계의 타입은 링크가 있는 줄의 문구로 남습니다. 범용 도구에는 타입 없는 간선으로 보이며, 명세가 정의하는 것은 거기까지입니다. 페이지를 읽는 사람에게는 타입이 보입니다.

## 비용과 하지 말아야 할 때

- **중복.** 같은 사실이 두 곳에 있습니다. 한쪽에서 다른 쪽을 생성하면 어긋날 위험은 없어지지만, 아무도 블록을 손으로 고치지 않을 때만 그렇습니다. 도구가 빌드할 때마다 다시 생성하지 못하면 두 사본은 어긋납니다.
- **긴 페이지와 지저분한 diff.** 관계가 바뀔 때마다 검토에서 두 번 보입니다. frontmatter에서 한 번, 본문에서 한 번입니다.
- **번들을 읽는 것이 자기 도구뿐이라면 생략합니다.** 이 파일을 여는 것이 우리 도구뿐이라면 본문 블록은 얻는 것이 없습니다. 번들을 공개할 때, 링크를 따라가는 에이전트에 넘길 때, OKF 뷰어를 쓸 때 추가하세요.

확장 키에 두는 다른 데이터에도 같은 논리가 적용됩니다. `x-acme-sha256`에 든 해시를 검증하는 것은 우리 검사 도구뿐이고, 다른 도구는 짝이 되는 `sources` 항목을 평범한 참조로 취급합니다. 해시가 틀렸다는 것을 다른 도구가 알아채리라고 기대하지 않는 한 문제가 없습니다. frontmatter가 혼자서는 할 수 없는 일의 더 넓은 목록은 [frontmatter만으로는 할 수 없었던 일](what-yaml-alone-cannot-do.md)에 있습니다.

## 어떻게 알았나

이 논증은 명세가 정의한 링크, 경로 필드, 번들 그래프에 근거합니다 (OKF v0.3 §2, §4.1, §6.2, §6.4). 우리 추적성 도구는 도입한 이후 확장 키에서 본문 블록을 생성해 왔습니다. 범용 OKF 도구마다 확장 키를 무시하는지 시험하지는 않았으며, 여러분의 생산자가 쓰는 키를 아는 도구라면 그것을 읽을 수도 있습니다. 의존하는 도구는 직접 확인하세요.
