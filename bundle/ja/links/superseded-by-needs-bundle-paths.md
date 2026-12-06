---
type: Pitfall
title: superseded_by はリポジトリからでなく、ページからの相対パスで書く
description: superseded_by をリポジトリのルートからのパスで書いたため、OKF のツールはページ自身のディレクトリから解決し、後継を見つけられませんでした。ページからの相対パスか、先頭にスラッシュを付けたバンドルのルートからのパスで書きます。
tags: [links, lifecycle, paths]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/superseded-by-needs-bundle-paths.md
x-okfbp-source-sha256: "fff94dfef0a6a0f6887406a3fd091db7178d2d69b5ca789bfae4f2e1d78079ff"
---

# superseded_by はリポジトリからでなく、ページからの相対パスで書く

`superseded_by` はパスであり、仕様は他のバンドル内のパスと同じように解決します。リポジトリのルートから書いたパスは、リポジトリを閲覧する人には正しく見えますが、OKF のツールにとってはどこも指していません。

## 何が起きたか

私たちの決定レコードは、より大きなリポジトリの中の 1 つのバンドルにあたるフォルダーにあります。決定が置き換えられたとき、古いレコードに `status: deprecated` を付け、`superseded_by` で新しいレコードを指しました。パスは、リポジトリのルートで打つときの書き方で書きました。

```yaml
---
type: Decision
title: Cache every response for five minutes
status: deprecated
superseded_by: docs/decisions/0042-cache-by-route.md   # from the repository root
---
```

[仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)は `superseded_by` をパスフィールドとし (OKF v0.3 §6.2)、バンドル内のパスをすべて同じ方法で解決します。スキーム付きの値は絶対 URL、`/` で始まる値はバンドルのルートから解決され、それ以外は、その値を含むファイルのディレクトリから解決されます (OKF v0.3 §6)。私たちの値には先頭のスラッシュがなかったので、ツールは `docs/decisions/docs/decisions/0042-cache-by-route.md` を探しました。

仕様は、こうした値についてバンドルのルートへのフォールバックを認めていますが、それは `okf_version` が 0.2 以前、またはバージョンを宣言していないバンドルに限られます (OKF v0.3 §6.2)。私たちのバンドルは `"0.3"` を宣言していたので、フォールバックは働きませんでした。これらのパスをファイルのディレクトリから解決することは、v0.2 から v0.3 への 2 つの破壊的変更の 1 つです (OKF v0.3 §13.1)。

これに気づいたのは、公式の検証ツールを私たちのバンドルに回したときです。14 のバンドルでエラーは 0 件、後継が存在しないという警告が 10 件ありました。10 件すべてがこの間違いでした。そのうち 1 件は、さらに別の問題を隠していました。指していたレコードは、そのファイル名では存在したことがなかったのです。後継は別の名前で、壊れたポインタには誰も気づいていませんでした。

## 私たちがしたこと

各値を、ページからの相対パスに書き直しました。

```yaml
---
type: Decision
title: Cache every response for five minutes
status: deprecated
superseded_by: 0042-cache-by-route.md
---
```

`/decisions/0042-cache-by-route.md`（バンドルのルートから）も有効です。コンシューマーは両方の形を解決しなければなりません (OKF v0.3 §6)。

そのうえで、書き方のガイドに注意書きを足すのでなく、自分たちの検査でこれを失敗させ、メッセージに直し方を入れました。

```text
decisions/0014-cache-everything.md: superseded_by docs/decisions/0042-cache-by-route.md does not exist.
Write it relative to this page: `0042-cache-by-route.md` (OKF v0.3 §6.2)
```

検査は、その値をリポジトリのルートからでも試します。そこにファイルがあれば、書くべき相対パスを出力します。どこにもなければ、後継のパスを、ページからの相対パスか、バンドルのルートからのパスで書くよう伝えます。誤った形を教えていた決定レコードのテンプレートのコメントも直しました。

### 決定の一部だけが置き換えられたとき

仕様は `superseded_by` に 1 つのパスを与え、意味を持たせるのは `status` が `deprecated` のときだけです (OKF v0.3 §5.4)。決定の一部だけが置き換えられたレコードは、まだ現行です。ステータスはそのままにして、どの部分が有効かを description と本文に書きます。

```yaml
description: Responses are cached per route. Decision 1 is replaced by 0058-cache-per-tenant.md; decisions 2 and 3 stand.
```

全体が置き換えられたレコードには、`status: deprecated` と `superseded_by` を付けます。削除はしません。決定の経緯が読めるままになり、古い参照も行き先を失わないからです。

## コストと、やらないほうがよい場合

書き直しは数行でした。検査のコストは、非推奨のページ 1 つにつきパスの検索 1 回です。

バンドルがリポジトリ全体なら、リポジトリのルートとバンドルのルートは同じで、先頭の `/` を付ければ、OKF のツールが正しく解決する、ルートからのパスになります。間違いは、ルートからのパスをスラッシュなしで書くことです。

## どうやって知ったか

`experienced` です。数字は、14 のバンドルに公式の検証ツールを 1 回回した結果で、警告 10 件はすべて、リポジトリのルートから書かれた `superseded_by` の値でした。
