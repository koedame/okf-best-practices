---
type: Practice
title: チェッカーの各テストを「〜のとき、〜こと」と名付けると、名前が仕様になる
description: バンドルのチェッカーのテストは、すべて「〜のとき、〜こと」の形で、条件と期待する動作を名前にしています。72 個のテスト名がそのままチェッカーのルール集として読め、レビューする人はテストの本体を読まなくても、変更がどの動作に関わるかが分かります。
tags: [checks, testing, documentation]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/test-names-as-specification.md
x-okfbp-source-sha256: "f4318d6066a05aab2ef032d6ed6957eaa42b11551ee6dde271a3bc941e7ac90a"
---

# チェッカーの各テストを「〜のとき、〜こと」と名付けると、名前が仕様になる

チェッカーのテストは、すべて「*条件*のとき、*期待する動作*こと」の形で名付けます。こうすると、テスト名の一覧がそのままチェッカーの仕様になり、何を報告し、何を無視し、異常があったときにどう振る舞うかが読み取れます。コードに合わせて別のルール文書を更新し続ける必要もありません。

## 起きたこと

独自のルールのためのチェッカーは、ルールを 1 つずつ足しながら大きくなります。`type` の欠落、どこからもたどれないページ、無効になったスタンプ、壊れた依存関係、といった具合です。どのルールにもエッジケースがあり、判断が潜んでいるのはそこです。わざと除外したページにも frontmatter は要るのか。補助ツールが壊れているとき、ページを「最新」とみなしてよいのか。こうした判断を別のルール文書にまとめても、コードから遅れがちです。遅れても何も失敗しないからです。

このチェッカーには、2 つのファイルに合わせて 72 個のテストがあり、テスト名はすべて同じパターンに従っています。この命名規則は、チェッカーに限らず、リポジトリのすべてのテストで使っています。

## 対応

パターンは「*ある状況*のとき、*チェッカーがする*こと」で、テスト名に 1 文で書きます。このチェッカーのテスト名の例です。

```text
when a new page has no frontmatter, report it with the lines to add
when a page has frontmatter but no type, report "no type", not "no frontmatter"
when a page is excluded from being a concept, do not report missing frontmatter
when an excluded page no longer exists, report that its exclusion line should be removed
when the type is not in the vocabulary, report it with the vocabulary
when a page is not reachable from an index, report the line to add to the nearest index
when superseded_by is written from the repository root, report the page-relative path to use
when the traceability tool does not run, report it instead of treating pages as caught up
when the traceability tool's output has an unknown shape, report it instead of treating pages as caught up
when a page is stamped and its source has not changed, report so and leave the value unchanged
when there are no problems, exit 0 and print one line
```

コードの上では、ふつうのテストファイルと変わりません。

```python
# tests/test_check_bundle.py  (illustrative)

def test_when_a_new_page_has_no_frontmatter_report_it_with_the_lines_to_add(tmp_bundle):
    tmp_bundle.write("how-to/rotate-keys.md", "# Rotate keys\n")
    out = run_checker(tmp_bundle)
    assert "how-to/rotate-keys.md: no frontmatter" in out.stdout
    assert "type:" in out.stdout and "description:" in out.stdout
    assert out.returncode == 1

def test_when_superseded_by_is_written_from_the_repository_root_report_the_relative_path(tmp_bundle):
    ...
```

詳細表示でテストスイートを動かすと、仕様が一覧で出ます。

```text
$ pytest tests/test_check_bundle.py -v
test_when_a_new_page_has_no_frontmatter_report_it_with_the_lines_to_add PASSED
test_when_a_page_has_frontmatter_but_no_type_report_no_type_not_no_frontmatter PASSED
...
```

実際に役立っている点は次のとおりです。

- **名前でレビューできる**。チェッカーを変更すると、差分に追加・変更されたテスト名が出ます。レビューする人はまずそこを読めば、どの動作が変わったかが分かります。
- **判断が、それを強制する場所に記録される**。「補助ツールが壊れているときは合格とみなさない」はテスト名そのものです。動作が変わればこのテストが失敗するので、コードとずれることがありません。
- **最初に読む資料になる**。新しいコントリビューターも、ルールの変更を頼まれたエージェントも、名前の一覧を 1 分で読み通し、変えたい動作にいちばん近いテストを見つけられます。

## コストと、向かない場合

- **名前が長くなる**。条件と動作を合わせると、識別子が長くなります。テストランナーやエディターは問題なく扱えますが、テスト出力の 1 行は長くなります。
- **名前と中身を一致させ続ける必要がある**。動作が変わったら名前も変えます。名前が言っていることと本体が確かめていることが食い違うテストは、名前に意味がないテストより害があります。
- **表すのは意図ではなく動作**。名前が伝えるのはチェッカーが何をするかで、そのルールがなぜあるのかではありません。理由は、そのルールを導入した決定レコードなど、別の場所に残してください。

ルールが 3 つほどでエッジケースもないチェッカーなら、ふつうのテスト名で十分です。このパターンが効いてくるのは、エッジケースに判断が含まれるようになってからです。

## 根拠

これは実際に続けているやり方で、チェッカーの 72 個のテストすべてに使っています。レビューの時間や欠陥が減るかどうかは測っていません。このガイドを書く際、補助ツールが壊れたときのチェッカーの動作（[チェッカーはフェイルクローズにする](checkers-must-fail-closed.md)）は、テストの本体ではなくテスト名を読んで調べました。
