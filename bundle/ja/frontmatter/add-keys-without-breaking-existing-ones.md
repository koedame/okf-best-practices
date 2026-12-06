---
type: Practice
title: "既存の frontmatter の上に OKF のキーを足す"
description: "ツールがすでにページの frontmatter を読んでいるなら、type、title、description を先頭に足し、既存のキーはそのままにします。これで出るバリデーターの通知は受け入れ、キーの名前を変えるのは、仕様が定義するキーと衝突するときだけにします。"
tags: [frontmatter, migration, extensions]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/add-keys-without-breaking-existing-ones.md
x-okfbp-source-sha256: "d096cd446878fdadb9c72da0a2a3775002a8385c3d3c2ce54429b31890e91f04"
---

# 既存の frontmatter の上に OKF のキーを足す

すでに frontmatter を持つページは、それを失わずにバンドルに加われます。約 1,000 の既存ページの先頭に 3 つのキーを足し、ほかは何も変えませんでした。そのため、それらのページを読むスクリプトは、変更なしで動き続けました。

## 起きたこと

約 1,000 枚のリファレンスカードのライブラリがありました。各カードはすでに frontmatter を持っていました。識別子、名前、カードが当てはまる状況のリスト、出典、そのほかいくつかのフィールドです。スクリプトがこれらのキーを読んで、カードを検索し、一覧にしています。OKF に合わせてキーの名前を変えると、スクリプト、そのテスト、すべてのカードを一度に変えることになります。

## 私たちがしたこと

各カードの先頭に `type`、`title`、`description` を置き、既存の行はすべて元の場所に残しました。`title` は、カードの既存の名前を繰り返します。2 つが食い違うとテストが失敗するので、重複がずれていくことはありません。

![足すのは 3 行だけで、既存のツールが読むキーは、バイト単位でそのまま残る。](add-keys-without-breaking-existing-ones.svg)

前:

```markdown
---
id: card-0412
name: Retry with jitter
applies_to: [http-client, queue-consumer]
sources:
  - url: https://example.com/backoff-notes
---
```

後:

```markdown
---
type: Reference
title: Retry with jitter
description: Spread retries with a random delay so that clients that failed together do not retry together.
id: card-0412
name: Retry with jitter
applies_to: [http-client, queue-consumer]
sources:
  - url: https://example.com/backoff-notes
---
```

行を挿入してください。YAML を読み込んで書き戻してはいけません。ブロックを再シリアライズする YAML ライブラリは、キーの順序を変え、引用符を変え、コメントを落とします。[仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)は、既存のファイルを変更するプロデューサーは、変更していない値を整形し直すべきでなく（SHOULD NOT）、知らないキーを残さなければならない（MUST）としています（OKF v0.3 §4, §4.1）。[触れていない部分は保つ](../extensions/preserve-what-you-did-not-touch.md)を参照してください。

## バリデーターの指摘と、それを受け入れた理由

公式バリデーターは、カードについて 2 種類の指摘を報告しました。どちらもエラーではありません。

- `x-` プレフィックスのないキーについての通知が約 1,100 件。仕様は、プロデューサーが自分のキーを `x-<producer>-<name>` と名づけるべき（SHOULD）としています（OKF v0.3 §4.1）。私たちの `id`、`name` などは、バンドルより前からありました。
- `sources` についての警告が約 1,500 件。カードは `sources` を、独自の形式の参照を並べる独自のリストとして使っていました。仕様も `sources` を定義しており、各項目に `resource` を求めています（OKF v0.3 §5.1）。私たちの項目は、URL を別のキーの下に持っていたので、バリデーターが指摘しました。

どちらも受け入れました。コンシューマーは未知のキーを拒否してはならないので（MUST NOT）（OKF v0.3 §4.1, §11）、カードはどの OKF ツールでも読めます。ツールは、理解できないものを読み飛ばします。名前を変えるには、スクリプトとすべてのカードを足並みをそろえて変える必要があり、それで得をする読み手はいません。

2 つ目の指摘は、始める前に確認すべきものです。既存のキーの名前を、仕様が定義するキーと照らしてください。`type`、`title`、`description`、`resource`、`tags`（OKF v0.3 §4.1）、そして `sources`、`generated`、`verified`、`status`、`stale_after`、`superseded_by` (OKF v0.3 §5) です。衝突すると、OKF のコンシューマーは、あなたの値を OKF の意味で読みます。`sources` では、それが警告になりました。`status` では、振る舞いが変わります。`draft | stable | deprecated` の外の値は、stable ではないものとして扱われ、現在の知識から外れます（OKF v0.3 §5.4）。

## コストと、やらないほうがよい場合

コストは、バリデーターの出力が騒がしくなることです。1 つのディレクトリからエラー以外の指摘が約 2,600 件出ると、本当の問題に気づきにくくなります。既知の指摘はレポートから除くか、カテゴリごとに読んでください。

既存のキーに重ねて足すのでなく、名前を変えたほうがよいのは、次のときです。

- 既存のキーが、仕様のキーと衝突し、意味が違う。
- キーを読むツールを変えるのが安く済む。データを `x-` キーに移すと、バンドルはすっきりします。[ツールのデータは拡張キーに置く](../extensions/keep-tool-data-in-extension-keys.md)を参照してください。プレフィックスは、[プレフィックスは早めに決める](../extensions/choose-your-prefix-early.md)の説明のとおり、1 回で決めてください。

## どう確かめたか

`experienced` です。約 1,000 枚のカードでこれを行い、その後で公式バリデーターを 1 回実行して、指摘を種類ごとに数えました。読み取りのスクリプトは、同じキーのまま動き続けました。公式バリデーター以外の OKF ツールを、カードに対して試してはいません。
