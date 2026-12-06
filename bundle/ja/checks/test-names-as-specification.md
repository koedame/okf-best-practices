---
type: Practice
title: チェッカーの各テストを「〜のとき、〜こと」と名付けると、名前が仕様になる
description: バンドルのチェッカーのテストは、すべて条件と期待する動作の形で名付けています。72 個のテスト名がそのままチェッカーのルールブックとして読め、レビューする人はテストの本体を読まなくても、変更がどの動作に関わるかが分かります。
tags: [checks, testing, documentation]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/test-names-as-specification.md
x-okfbp-source-sha256: "f4318d6066a05aab2ef032d6ed6957eaa42b11551ee6dde271a3bc941e7ac90a"
---

# チェッカーの各テストを「〜のとき、〜こと」と名付けると、名前が仕様になる

チェッカーのテストは、すべて「*条件*のとき、*期待する動作*」の形で名付けます。そうすれば、テスト名の一覧がそのままチェッカーの仕様になります。何を報告し、何を無視し、何かがおかしいときにどうするかが分かります。別のルール文書をコードに合わせて更新し続ける必要はありません。

## 起きたこと

自分たちのバンドルのルールのためのチェッカーは、ルールが 1 つずつ増えて育ちます。`type` の欠落、届かないページ、古いスタンプ、壊れた依存関係といった具合です。どのルールにもエッジケースがあり、決定が隠れているのはそこです。わざと除外したページにも frontmatter は必要でしょうか。壊れた補助ツールは「最新」とみなすべきでしょうか。これらを並べた別のルール文書は、コードに遅れがちです。遅れても、何も失敗しないからです。

私たちのチェッカーには、2 つのファイルに 72 個のテストがあり、テスト名はすべて 1 つのパターンに従っています。この命名規則は、チェッカーのテストだけでなく、リポジトリのすべてのテストに使っています。

## 私たちがしたこと

パターンは「*ある状況*のとき、*チェッカーがすること*」で、テスト名に 1 つの文として書きます。私たちのテスト名の例です。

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

コードでは、ほかのテストファイルと変わりません。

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

詳細な出力でスイートを動かすと、仕様が表示されます。

```text
$ pytest tests/test_check_bundle.py -v
test_when_a_new_page_has_no_frontmatter_report_it_with_the_lines_to_add PASSED
test_when_a_page_has_frontmatter_but_no_type_report_no_type_not_no_frontmatter PASSED
...
```

実際に得られているものは次のとおりです。

- **名前でレビューできる。** チェッカーを変更すると、追加または変更されたテスト名が見えます。レビューする人はまずそれを読み、どの動作が変わったかが分かります。
- **決定が、強制される場所に記録される。** 「壊れた補助ツールは合格とはみなさない」は、テスト名です。これが変われば失敗するのはコードそのものなので、コードからずれることはありません。
- **入口になる。** 新しいコントリビューターや、ルールの変更を頼まれたエージェントは、名前を 1 分で読み通し、変えようとしている動作にいちばん近いテストを見つけられます。

## コストと、やらないほうがよい場合

- **名前が長くなる。** 条件と動作を合わせると、長い識別子になります。テストランナーやエディターは扱えますが、テスト出力の 1 行は広くなります。
- **名前を正直に保つ必要がある。** 動作が変わったら、名前も変えます。名前が言っていることと本体が確かめていることが違うテストは、名前のないテストより悪いです。
- **意図ではなく動作を表す。** 名前が言うのはチェッカーが何をするかで、ルールがなぜあるのかではありません。「なぜ」は、そのルールを導入した決定レコードなど、別の場所に残してください。

チェッカーのルールが 3 つで、エッジケースもないなら、ふつうのテスト名で十分です。このパターンが効いてくるのは、エッジケースが決定を担い始めてからです。

## どう確かめたか

これは私たちのやり方で、チェッカーの 72 個のテストすべてに使っています。レビュー時間や欠陥が減るかどうかは測っていません。このガイドを書くときに、補助ツールが壊れたときのチェッカーの動作（[チェッカーはフェイルクローズにする](checkers-must-fail-closed.md)）を調べたのは、テストの本体ではなくテスト名を読んでのことでした。
