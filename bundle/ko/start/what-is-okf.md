---
type: Overview
title: OKF란?
description: Open Knowledge Format과 이 가이드가 다루는 범위에 대한 짧은 소개.
tags: [okf, introduction]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/what-is-okf.md
x-okfbp-source-sha256: "a8fd8bf6af834483610e21be557752974e51e3095c503b18fb887133b6d72afe"
---
# OKF란?

Open Knowledge Format (OKF)은 지식을 Markdown 파일의 디렉터리로 배포하기 위한 개방형 형식입니다. 각 파일은 그 페이지를 설명하는 YAML frontmatter로 시작하고, 그 뒤에 일반적인 Markdown 본문이 이어집니다.

이런 파일의 모음을 번들(bundle)이라고 부릅니다. 번들의 루트에는 `index.md`가 있어 전체를 소개하고 안에 있는 페이지로 연결합니다. 번들은 평범한 파일일 뿐이어서 사람은 어떤 편집기로든 읽을 수 있고, 팀은 버전 관리에 보관할 수 있으며, 도구와 AI 에이전트도 별도의 소프트웨어 없이 불러올 수 있습니다.

이 가이드는 OKF 번들을 작성하고 유지하는 방법을 실제로 시도해 본 결과를 바탕으로 모았습니다. 이 가이드 자체도 OKF 번들이므로, 여기서 설명하는 방법을 스스로 따릅니다.

명세는 [open-knowledge-format](https://github.com/open-knowledge-format/open-knowledge-format) 리포지토리에서 관리됩니다. 이 가이드는 비공식이며 명세 관리자와 관련이 없습니다. 둘이 어긋나면 명세를 따릅니다.
