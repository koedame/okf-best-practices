---
type: Practice
title: 설계에 선언한 의존 방향을 코드의 import와 대조하고, 읽지 못한 언어를 밝히세요
description: "에이전트는 파일에 이미 있는 import를 따라 쓰므로, 의도한 방향을 어기는 import 하나가 퍼집니다. 설계가 선언한 의존성과 코드의 import를 비교하고, 예외는 이유가 있을 때만 허용하며, 검사가 읽지 못하는 언어와 경우를 보고하세요."
tags: [checks, dependencies, imports, architecture]
x-okfbp-nav-title: "선언한 의존성과 import 대조"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/check-declared-dependencies-against-imports.md
x-okfbp-source-sha256: "099c6fba4a24331a4486b1789b5647d38966be26b7cb4202599344c1f00bae89"
---

# 설계에 선언한 의존 방향을 코드의 import와 대조하고, 읽지 못한 언어를 밝히세요

설계는 어떤 컴포넌트가 어떤 컴포넌트에 의존해도 되는지 정합니다. 코드는 import 한 줄로 그와 다르게 쓸 수 있습니다. 둘을 비교하고, 이유가 있는 예외만 받아들이며, 비교로 읽지 못한 것을 보고하세요.

## 있었던 일

에이전트는 같은 파일이나 이웃 파일에 이미 있는 import를 따라 새 import를 씁니다. import 하나가 잘못된 방향으로 가면 다음 import도 그것을 따릅니다. 사람이 알아차릴 즈음에는 설계의 의존 방향이 코드가 따르지 않는 그림이 되어 있습니다.

페이지 사이의 링크로는 이 문제를 풀 수 없습니다. 링크는 한 페이지가 다른 페이지를 언급한다는 뜻일 뿐입니다([링크는 의존성이 아닙니다](../links/links-are-not-dependencies.md) 참고). 의존 방향은 따로 선언해야 하고, 코드를 읽는 검사가 있어야 합니다.

## 우리가 한 일

번들은 검사 도구 설정에 `dependencies` 절을 추가해서 이 검사를 켭니다. 설계 페이지의 컴포넌트는 자신이 의존하는 대상을 선언합니다. 검사 도구는 컴포넌트마다 코드의 import를 읽어서 컴포넌트로 대응시킵니다.

```text
for each import in the code of component A that resolves to component B:
    if B is not among A's declared dependencies:
        error  undeclared-dependency  A -> B
```

선언된 의존성이 없는 import는 오류입니다. 검사 도구는 파일을 쓸 때, 린트를 실행할 때, 변경이 main 브랜치에 들어가기 전의 관문에서 실행됩니다.

**예외에는 이유가 필요합니다.** 방향을 일부러 어기려면 양쪽을 명시하고 이유를 적은 항목을 추가합니다.

```yaml
dependencies:
  allow:
    - { from: component-a, to: component-e, why: "The migration step needs a check that lives in e" }
```

`why`가 없는 항목은 그 자체로 오류입니다. 방향이 왜 깨졌는지 궁금한 다음 사람이 그 이유를 읽습니다.

**읽지 않은 것을 밝힙니다.** 검사 도구는 Python, JavaScript와 TypeScript, Rust, Go, Java, Kotlin의 import를 읽습니다. 다른 언어는 읽지 않습니다. 그런 언어에 대해서는 읽지 않은 파일이 몇 개인지 정보성 지적으로 출력합니다. 그래서 통과는 "읽을 수 있는 파일은 서로 맞는다"는 뜻이고, 보고서는 그 이상을 말하지 않습니다.

다음은 이 검사가 보지 못하는 것입니다.

- 실행 중에 만들어지는 import 대상
- 선언했지만 아무도 import하지 않는 의존성. 쓰지 않는 선언은 조용히 넘어갑니다.
- import를 거치지 않는 컴포넌트 사이의 호출

## 비용과 쓰지 말아야 하는 경우

- **코드를 컴포넌트에 대응시키는 표가 필요하고**, 선언한 의존성을 최신으로 유지해야 합니다. 이 표가 없으면 검사는 아무것도 읽지 못합니다. [검사할 대상이 없는 규칙이 보고하는 오류 0건은 통과가 아닙니다](zero-subjects-is-not-a-pass.md)를 참고하세요.
- **읽지 못하는 언어는 빈틈입니다.** 코드가 검사 도구가 읽지 못하는 언어로 쓰인 곳에서는 이 검사가 아무것도 지켜 주지 않습니다.
- **선택 적용입니다.** 이 절을 추가하지 않은 번들은 검사하지 않으며, 의도한 것입니다. [새 규칙은 기존 페이지 전체가 아니라 새 페이지에 적용하기](dont-apply-new-rules-retroactively.md)를 참고하세요.

## 근거

근거 수준은 `reasoned`(추론)입니다. 이 검사에 등록된 예외는 우리 추적성 도구의 번들 안에 하나 있고, 검사를 추가한 변경에서 함께 추가했습니다. 다른 번들 두 곳은 이 절을 비워 둔 채 검사를 켰습니다. 도구 자체의 번들에서는 이 검사가 아무것도 지적하지 않았습니다. 이 검사가 위반을 잡아서 사람이 고친 적이 있는지는 확인하지 않았고, 위반 수도 세지 않았습니다. 재작업을 막는다고는 말할 수 없습니다.

[형식은 문서에 적은 규칙이 아니라 검사로 강제하기](enforce-with-checks-not-prose.md)도 참고하세요.
