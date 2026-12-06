---
type: Pitfall
title: 2 回のアップグレードで 4 つの破壊的変更
description: v0.1 から v0.3 までの間に、OKF の仕様は、各アップグレードで 2 つずつ、4 つの破壊的変更を行いました。1.0 より前なら許されることです。frontmatter は安定してきたキーだけにとどめ、対象にするバージョンを固定してください。
tags: [versions, breaking-changes, adoption]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/four-breaking-changes-in-two-upgrades.md
x-okfbp-source-sha256: "0f476f4e85b88b4e626a5ed1cf8312125ddcf5bb9860caeefa0562cc66766d6f"
---

# 2 回のアップグレードで 4 つの破壊的変更

OKF は 1.0 に達していません。v0.1 から v0.3 に進む間に、アップグレードのたびに 2 つのものが壊れました。今から採用するなら、次の破壊に備えてください。frontmatter は動いていないキーだけにとどめ、どのバージョンの、どの版の本文に従っているかを記録します。

## 起きたこと

![OKF は 1.0 より前に、2 回のアップグレードで 4 つの破壊的変更を行った。各アップグレードで 2 つずつ。](okf-version-timeline.svg)

破壊的変更は、仕様自身の変更点の一覧に挙げられています。v0.1 から v0.2 まで（OKF v0.3 Appendix B.1）は次のとおりです。

1. **`generated.at` が `timestamp` を置き換えた。** `generated` がないときは、コンシューマーは古い `timestamp` にフォールバックしてもかまいません。

   ```yaml
   # v0.1
   timestamp: "<when the content last changed>"
   # v0.2 and later
   generated: { by: writer-agent/1.0, at: "<when the content last changed>" }
   ```

2. **frontmatter の `sources` が、本文の `# Citations` リストを置き換えた。** コンシューマーは、古い `# Citations` の節を引き続きパースしてもかまいません。

v0.2 から v0.3 まで（OKF v0.3 §13.1）は次のとおりです。

3. **先頭に `/` のないパスのフィールドは、それを含むファイルのディレクトリから解決される。** v0.2 の例のように、バンドルのルートから書かれた先頭に `/` のないパスは、もう解決されません。0.2 以前、またはバージョンなしを宣言するバンドルについては、コンシューマーがバンドルのルートをフォールバックとして試してもかまいません（OKF v0.3 §6.2）。

   ```yaml
   # in the file guides/deploy.md
   superseded_by: guides/deploy-v2.md     # v0.2 reading: from the bundle root
                                          # v0.3 reading: guides/guides/deploy-v2.md
   superseded_by: deploy-v2.md            # v0.3: from this file's directory
   superseded_by: /guides/deploy-v2.md    # both versions: a leading / means the bundle root
   ```

4. **信頼レベルは、現在有効な検証からのみ決まる。** `verified` イベントが有効なのは、その時刻が `generated.at` 以降の場合だけです（OKF v0.3 §5.3）。人のレビューのあとに編集されたページは、人がレビューしたものから外れます。フォールバックはありません。

v0.3 では、`superseded_by`、`title`、`description`、バンドルのルートのインデックスの `license`、`x-` 拡張キーのルールも加わりました（OKF v0.3 §13.3）。タイムスタンプの形式や、リンクとパスの解決のしかたなど、いくつかのルールは、壊すことなく明確化されました（OKF v0.3 §13.2）。

これは、どれもルール違反ではありません。1.0 より前は、変更点の節が 1 つ 1 つ挙げている限り、マイナーバージョンに破壊的変更が含まれてもかまいません（OKF v0.3 §12）。仕様は、1.0 がいつ来るか、何を要件とするかを述べていません。

## 私たちがしたこと

私たちのバンドルには v0.2 向けに書かれたものがあり、それを v0.3 に移しました。

- **バージョンを固定した。** 各バンドルのルートの `index.md` に `okf_version: "0.3"` を宣言し、値が違えばチェッカーが失敗します。上げるのは、意図した変更です。
- **frontmatter を 3 つのキーにとどめた。** 私たちのページは `type`、`title`、`description` を持ちます。4 つの破壊的変更はどれもこれらに触れていないので、バージョンが変わっても、ほとんどのページは編集が要りませんでした。
- **アップグレードのたびに語彙を読み直す。** バージョンが上がるときは、種類の一覧と必須キーを新しい本文に照らして見直します。
- **バージョン番号だけでなく、コミットを記録する。** v0.3 からドラフトの表記が外れた日に、MUST や SHOULD などのキーワードを定義する文も、本文から削除されました。仕様は、バージョンがリリースされたあとは、その規定の本文を変えるには新しいバージョンが要ると述べています（OKF v0.3 §12）。この編集がそれにあたるかどうかは、説明されていませんでした。読んだコミットを記録しておけば、あとでこの問いに答えられます。

```yaml
# bundle-root index.md
---
okf_version: "0.3"
title: Operations handbook
description: How our services are deployed, monitored and recovered.
---
```

## コストと、あまり問題にならない場合

この変動は、最初に採用を見送った理由の 1 つでした。形式に従うコストが、測定できる利点より先に来たのです（[採用する前に測る](../adopt/measure-before-you-adopt.md)を参照）。アップグレードのたびに、語彙、チェッカー、パスのフィールドや検証を使うすべてのページの見直しが要ります。

ページが `type`、`title`、`description` だけを使っているなら、4 つの変更は、どれもそのページに触れなかったでしょう。壊れたのは、`sources`、パスのフィールド、信頼レベルでした。それらを多く使うほど、アップグレードのコストは大きくなります。

## どう確かめたか

これは `experienced` です。私たちは、自分たちのバンドルを v0.2 から v0.3 に移しました。4 つの変更の一覧は、私たち自身の数え方ではなく、仕様の変更点の節（OKF v0.3 Appendix B.1 と §13.1）から取っています。v0.3 の日付は、仕様のリポジトリの公開コミット履歴によります。
