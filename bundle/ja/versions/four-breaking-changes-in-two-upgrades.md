---
type: Pitfall
title: 2 回のアップグレードで 4 つの破壊的変更
description: OKF の仕様は v0.1 から v0.3 までに、アップグレードごとに 2 つずつ、合わせて 4 つの破壊的変更を入れました。1.0 より前なので許されている変更です。frontmatter には安定してきたキーだけを使い、対象のバージョンを固定してください。
tags: [versions, breaking-changes, adoption]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/four-breaking-changes-in-two-upgrades.md
x-okfbp-source-sha256: "0f476f4e85b88b4e626a5ed1cf8312125ddcf5bb9860caeefa0562cc66766d6f"
---

# 2 回のアップグレードで 4 つの破壊的変更

OKF はまだ 1.0 に達していません。v0.1 から v0.3 までのアップグレードでは、毎回 2 つずつ互換性が壊れました。これから導入するなら、次の破壊的変更を見込んでおいてください。frontmatter には安定しているキーだけを使い、どのバージョンの、どの時点の本文に従っているかを記録します。

## 起きたこと

![OKF は 1.0 より前の 2 回のアップグレードで、2 つずつ、合わせて 4 つの破壊的変更を入れた。](okf-version-timeline.svg)

破壊的変更は、仕様自身の変更点の一覧に載っています。v0.1 から v0.2 への変更（OKF v0.3 Appendix B.1）は次のとおりです。

1. **`timestamp` が `generated.at` に置き換わった**。`generated` がない場合、コンシューマーは古い `timestamp` にフォールバックしてもかまいません。

   ```yaml
   # v0.1
   timestamp: "<when the content last changed>"
   # v0.2 and later
   generated: { by: writer-agent/1.0, at: "<when the content last changed>" }
   ```

2. **本文の `# Citations` リストが、frontmatter の `sources` に置き換わった**。コンシューマーは、古い `# Citations` の節を引き続きパースしてもかまいません。

v0.2 から v0.3 への変更（OKF v0.3 §13.1）は次のとおりです。

3. **先頭に `/` のないパスフィールドは、そのフィールドを書いたファイルのディレクトリを起点に解決するようになった**。v0.2 の例のようにバンドルのルートを起点にして `/` なしで書いたパスは、もう解決されません。バージョンを 0.2 以前と宣言しているバンドルや、バージョンを宣言していないバンドルでは、コンシューマーがフォールバックとしてバンドルのルートから試してもかまいません（OKF v0.3 §6.2）。

   ```yaml
   # in the file guides/deploy.md
   superseded_by: guides/deploy-v2.md     # v0.2 reading: from the bundle root
                                          # v0.3 reading: guides/guides/deploy-v2.md
   superseded_by: deploy-v2.md            # v0.3: from this file's directory
   superseded_by: /guides/deploy-v2.md    # both versions: a leading / means the bundle root
   ```

4. **信頼レベルは、いま有効な検証だけで決まるようになった**。`verified` イベントが有効なのは、その時刻が `generated.at` 以降の場合だけです（OKF v0.3 §5.3）。人がレビューしたあとで編集されたページは、人がレビューしたページとして扱われなくなります。フォールバックはありません。

v0.3 では、`superseded_by`、`title`、`description`、バンドルのルートのインデックスの `license`、`x-` 拡張キーのルールも加わりました（OKF v0.3 §13.3）。タイムスタンプの形式や、リンクとパスの解決のしかたなど、いくつかのルールは、互換性を保ったまま明確になりました（OKF v0.3 §13.2）。

どれもルール違反ではありません。1.0 より前は、変更点の節にすべて挙げてあれば、マイナーバージョンに破壊的変更を含めてもよいことになっています（OKF v0.3 §12）。1.0 がいつ出るのか、1.0 になる条件は何かは、仕様に書かれていません。

## 対応

v0.2 向けに書いたバンドルがあり、それを v0.3 に移しました。

- **バージョンを固定した**。各バンドルのルートの `index.md` で `okf_version: "0.3"` を宣言し、値が違えばチェッカーが失敗するようにしました。バージョンは、意図した変更としてだけ上げます。
- **frontmatter を 3 つのキーにとどめた**。ページが持つのは `type`、`title`、`description` です。4 つの破壊的変更はどれもこの 3 つに関係しないので、バージョンが変わっても、ほとんどのページは編集せずに済みました。
- **アップグレードのたびに語彙を読み直す**。バージョンを上げるときは、種類の一覧と必須キーを新しい本文と突き合わせて見直します。
- **バージョン番号だけでなく、コミットを記録する**。v0.3 からドラフトの表記が外れた日に、MUST や SHOULD などのキーワードを定義する文も本文から削除されました。仕様には、リリースしたバージョンの規定の本文を変えるには新しいバージョンが要る、と書かれています（OKF v0.3 §12）。この削除がそれに当たるのかどうかは、説明がありませんでした。読んだコミットを記録しておけば、あとでこの問いに答えられます。

```yaml
# bundle-root index.md
---
okf_version: "0.3"
title: Operations handbook
description: How our services are deployed, monitored and recovered.
---
```

## コストと、あまり問題にならない場合

仕様が変わり続けることは、最初に導入を見送った理由の 1 つでした。形式に従うコストのほうが、測れる利点より先に発生したからです（[採用する前に測る](../adopt/measure-before-you-adopt.md)を参照）。アップグレードのたびに、語彙、チェッカー、そしてパスフィールドや検証を使うすべてのページを見直す必要があります。

`type`、`title`、`description` だけを使うページなら、4 つの変更のどれにも影響を受けなかったはずです。壊れたのは `sources`、パスフィールド、信頼レベルでした。これらを多く使うほど、アップグレードのコストは大きくなります。

## 根拠

`experienced` です。自分たちのバンドルを実際に v0.2 から v0.3 に移しました。4 つの変更の一覧は自分たちで洗い出したものではなく、仕様の変更点の節（OKF v0.3 Appendix B.1 と §13.1）から取っています。v0.3 の日付は、仕様のリポジトリで公開されているコミット履歴によります。
