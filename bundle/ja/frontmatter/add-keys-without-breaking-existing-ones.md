---
type: Practice
title: "既存の frontmatter の上に OKF のキーを足す"
description: "ツールがすでにページの frontmatter を読んでいるなら、type、title、description を先頭に足し、既存のキーはそのままにします。そのせいで出るバリデーターの通知は受け入れ、キーの名前を変えるのは、仕様が定義するキーと衝突するときだけにします。"
tags: [frontmatter, migration, extensions]
x-okfbp-nav-title: "frontmatter へのキー追加"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/add-keys-without-breaking-existing-ones.md
x-okfbp-source-sha256: "341213645de55c144e3c4aa7542c797d7a4d873c547e90830b80b063d03bd810"
---

# 既存の frontmatter の上に OKF のキーを足す

すでに frontmatter があるページも、それを失わずにバンドルに入れられます。約 1,000 の既存ページの先頭に 3 つのキーを足し、ほかは何も変えませんでした。そのため、これらのページを読むスクリプトは手を入れずに動き続けました。どちらも測って確かめています。どのカードもちょうど 3 行増えて 1 行も減っておらず、スクリプトの出力は前後でまったく同じでした。

## 起きたこと

約 1,000 枚のリファレンスカードを集めたライブラリがありました。どのカードにもすでに frontmatter があり、識別子、名前、カードが当てはまる状況のリスト、出典などのフィールドが入っていました。スクリプトがこれらのキーを読んで、カードを検索したり一覧にしたりしています。OKF に合わせてキーの名前を変えていたら、スクリプトとそのテスト、すべてのカードを一度に変えなければなりませんでした。

## 対応

各カードの先頭に `type`、`title`、`description` を置き、既存の行はすべて元の位置に残しました。`title` にはカードの既存の名前をそのまま繰り返します。2 つが食い違うとテストが失敗するので、同じ値を 2 か所に持っても食い違いが残ることはありません。

![足すのは 3 行だけで、既存のツールが読むキーは 1 バイトも変わりません。](add-keys-without-breaking-existing-ones.svg)

前：

```markdown
---
id: card-0412
name: Retry with jitter
applies_to: [http-client, queue-consumer]
sources:
  - url: https://example.com/backoff-notes
---
```

後：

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

行はテキストとして挿入してください。YAML を読み込んでから書き戻してはいけません。ブロックをシリアライズし直す YAML ライブラリは、キーの順序や引用符を変え、コメントを落とすことがあります。あとから、移行前の状態のカードで試しました。よく使われる Python の YAML ライブラリで各カードの frontmatter のブロックを読み込み、既定の設定で書き出し直すと、すべてのカードのバイト列が変わりました。主な原因は長い行の折り返し直しで、これは検索にも響きます。[文の途中で改行すると、行単位の検索で語句が見つからない](../agents/wrapped-lines-hide-phrases-from-search.md)からです。行の折り返しを止めても 36% のカードが変わり、コメントのあった数枚のカードではコメントが消えました。ライブラリによっては、書き方だけでなく値も変えます。5 つのライブラリを比べたのが[frontmatter を読み込んで書き戻すと、変更していないキーまで書き換わる](yaml-round-trips-rewrite-untouched-keys.md)です。[仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)は、既存のファイルを変更するプロデューサーについて、変更していない値を整形し直すべきではなく（SHOULD NOT）、知らないキーは残さなければならない（MUST）としています（OKF v0.3 §4, §4.1）。[変更していないバイトはすべてそのまま残す](../extensions/preserve-what-you-did-not-touch.md)を参照してください。

## バリデーターの指摘と、それを受け入れた理由

公式バリデーターは、カードに 2 種類の指摘を出しました。どちらもエラーではありません。

- `x-` プレフィックスのないキーについての通知が約 1,000 件（カード 1 枚につき 1 件）。仕様は、プロデューサーが自分のキーを `x-<producer>-<name>` と名付けるべき（SHOULD）としています（OKF v0.3 §4.1）。カードの `id`、`name` などは、バンドルを作る前からあったキーです。
- `sources` についての警告が約 1,500 件で、すべてのカードに散らばっていました。カードでは `sources` を、独自の形式の参照を並べるリストとして使っていました。仕様も `sources` を定義しており、各項目に `resource` を求めています（OKF v0.3 §5.1）。カードの項目は URL を別のキーの下に置いていたので、バリデーターに指摘されました。

どちらの指摘も受け入れました。コンシューマーは未知のキーを拒否してはならないので（MUST NOT）（OKF v0.3 §4.1, §11）、カードはどの OKF ツールでも読めます。ツールは理解できないキーを読み飛ばします。名前を変えるには、スクリプトとすべてのカードを同時に変える必要があり、しかもそれで得をする読み手はいません。

始める前に確かめておくべきなのは、2 つ目の指摘のほうです。既存のキーの名前を、仕様が定義するキーと突き合わせてください。`type`、`title`、`description`、`resource`、`tags`（OKF v0.3 §4.1）、そして `sources`、`generated`、`verified`、`status`、`stale_after`、`superseded_by`（OKF v0.3 §5）です。名前が衝突すると、OKF のコンシューマーはその値を OKF の意味で読みます。`sources` では、それが警告になりました。`status` なら挙動が変わります。`draft | stable | deprecated` 以外の値は stable ではないものとして扱われ、現在有効な知識から外されます（OKF v0.3 §5.4）。

## コストと、向かない場合

バリデーターの出力に指摘が大量に並びます。1 つのディレクトリからエラー以外の指摘が約 2,500 件も出ると、本当の問題を見落としやすくなるので、既知の指摘はレポートから除くか、カテゴリごとに分けて読んでください。

既存のキーを残して足すより、名前を変えたほうがよいのは次のときです。

- 既存のキーが仕様のキーと名前で衝突し、意味が違う。
- キーを読むツールを安く変えられます。データを `x-` キーに移すと、バンドルが整理されます。[ツールのデータは拡張キーに置く](../extensions/keep-tool-data-in-extension-keys.md)を参照してください。プレフィックスは、[プレフィックスは早めに決める](../extensions/choose-your-prefix-early.md)で説明しているとおり、一度で決めてください。

## 根拠

`measured` です。約 1,000 枚のカードのライブラリ 1 つで測りました。移行でのすべてのカードの差分を読みました。どのカードも frontmatter の先頭に同じ 3 行が加わっただけで、既存の行は 1 行も消えたり変わったりしていません。移行の前と後のカードに対して、カードを読むスクリプトを 5 種類の問い合わせで実行し、5 つの出力はすべて同じでした。公式の v0.3 のバリデーターを実行し直し、カードについての指摘を種類ごとに数えました。通知が約 1,000 件、警告が約 1,500 件で、エラーはありません。YAML の読み込みと書き戻しは、コピーで行った別の実験で、ライブラリ 1 つを既定の設定で使いました。コメントやレイアウトを保つライブラリなら、変わる量は少ないかもしれません。どのチェックも何度実行しても同じ結果になるので、1 回ずつ実行しました。公式バリデーター以外の OKF ツールはカードで試していません。
