---
type: Pitfall
title: superseded_by はリポジトリからでなく、ページからの相対パスで書く
description: superseded_by をリポジトリのルートからのパスで書いたところ、OKF のツールはそれをページのあるディレクトリから解決し、後継を見つけられませんでした。ページからの相対パスか、先頭にスラッシュを付けたバンドルのルートからのパスで書きます。
tags: [links, lifecycle, paths]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/superseded-by-needs-bundle-paths.md
x-okfbp-source-sha256: "fff94dfef0a6a0f6887406a3fd091db7178d2d69b5ca789bfae4f2e1d78079ff"
---

# superseded_by はリポジトリからでなく、ページからの相対パスで書く

`superseded_by` はパスなので、仕様はバンドル内のほかのパスと同じ規則で解決します。リポジトリのルートから書いたパスは、リポジトリを見ている人には正しく見えますが、OKF のツールから見るとどこも指していません。

## 起きたこと

決定レコードは、大きなリポジトリの中の 1 つのディレクトリにあり、そのディレクトリが 1 つのバンドルです。決定を置き換えるときは、古いレコードに `status: deprecated` を付け、`superseded_by` で新しいレコードを指しました。パスは、リポジトリのルートでコマンドを打つときと同じ書き方にしていました。

```yaml
---
type: Decision
title: Cache every response for five minutes
status: deprecated
superseded_by: docs/decisions/0042-cache-by-route.md   # from the repository root
---
```

[仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)は `superseded_by` をパスフィールドとし（OKF v0.3 §6.2）、バンドル内のパスをすべて同じ方法で解決します。スキーム付きの値は絶対 URL として扱い、`/` で始まる値はバンドルのルートから、それ以外はその値を書いたファイルのディレクトリから解決します（OKF v0.3 §6）。値に先頭のスラッシュがなかったので、ツールは `docs/decisions/docs/decisions/0042-cache-by-route.md` を探しました。

仕様は、こうした値をバンドルのルートから解決し直すフォールバックを認めていますが、対象は `okf_version` が 0.2 以前か、バージョンを宣言していないバンドルだけです（OKF v0.3 §6.2）。このバンドルは `"0.3"` を宣言していたので、フォールバックは効きませんでした。これらのパスをファイルのディレクトリから解決するようにしたのは、v0.2 から v0.3 での 2 つの破壊的変更のうちの 1 つです（OKF v0.3 §13.1）。

気づいたのは、自分たちのバンドルに公式バリデーターをかけたときです。14 のバンドルでエラーは 0 件、後継が存在しないという警告が 10 件出て、10 件すべてがこの誤りでした。そのうち 1 件には、別の問題も隠れていました。指していたレコードは、そのファイル名では一度も存在していなかったのです。後継は別の名前で作られていて、壊れた参照に誰も気づいていませんでした。

## 対応

各値を、ページからの相対パスに書き直しました。

```yaml
---
type: Decision
title: Cache every response for five minutes
status: deprecated
superseded_by: 0042-cache-by-route.md
---
```

`/decisions/0042-cache-by-route.md`（バンドルのルートから）も有効です。コンシューマーは両方の形を解決しなければなりません（OKF v0.3 §6）。

そのうえで、書き方のガイドに注意書きを足すのではなく、自前のチェッカーがこの誤りでエラーを出すようにし、メッセージに直し方を入れました。

```text
decisions/0014-cache-everything.md: superseded_by docs/decisions/0042-cache-by-route.md does not exist.
Write it relative to this page: `0042-cache-by-route.md` (OKF v0.3 §6.2)
```

チェッカーは、その値をリポジトリのルートからも解決してみます。そこにファイルがあれば、書くべき相対パスを表示します。どこにもなければ、後継のパスをページからの相対パスか、バンドルのルートからのパスで書くよう促します。誤った書き方を案内していた、決定レコードのテンプレートのコメントも直しました。

### 決定の一部だけが置き換えられたとき

仕様では `superseded_by` に書けるパスは 1 つで、意味を持つのは `status` が `deprecated` のときだけです（OKF v0.3 §5.4）。決定の一部だけが置き換えられたレコードは、まだ有効です。ステータスは変えず、どの部分が有効かを description と本文に書きます。

```yaml
description: Responses are cached per route. Decision 1 is replaced by 0058-cache-per-tenant.md; decisions 2 and 3 stand.
```

全体が置き換えられたレコードには、`status: deprecated` と `superseded_by` を付けます。削除はしません。決定の経緯が読めるままになり、古い参照も行き先を失わないからです。

## コストと、向かない場合

書き直したのは数行でした。チェックのコストは、非推奨のページ 1 つにつき、パスを 1 回探すだけです。

バンドルがリポジトリ全体なら、リポジトリのルートとバンドルのルートは同じです。先頭に `/` を付ければ、OKF のツールが正しく解決できるルートからのパスになります。誤りになるのは、ルートからのパスをスラッシュなしで書いた場合です。

## 根拠

`experienced` です。数字は 14 のバンドルに公式バリデーターを 1 回かけた結果で、警告 10 件はすべて、リポジトリのルートから書いた `superseded_by` の値によるものでした。
