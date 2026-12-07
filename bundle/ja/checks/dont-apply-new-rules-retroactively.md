---
type: Practice
title: "新しいルールは、既存のすべてのページではなく新しいページに適用する"
description: "決定レコードに「確かめていないこと」の節を必須にしたとき、チェッカーはその節があるレコードにだけルールを適用し、古いレコードには手を付けませんでした。既存のページをすべて失敗させる新しいルールは、1 つの決定を大掃除のプロジェクトに変えてしまうか、誰も有効にしないルールで終わります。"
tags: [checks, rules, migration]
x-okfbp-nav-title: "新ルールの適用先"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/dont-apply-new-rules-retroactively.md
x-okfbp-source-sha256: "6f8d256ba1c1f1e7ae99a0d11b066a3d3ffd0eaabf53af6ef1db2c8609c32a0b"
---

# 新しいルールは、既存のすべてのページではなく新しいページに適用する

チェッカーにルールを足すときは、これから書くページだけに適用されるよう範囲を絞ります。ルールができる前に書かれたページが、そのルールのせいで失敗し始めるようではいけません。そうなると、新しいルールを初めて動かした時点でバンドル全体が赤くなり、過去のページを一度にすべて書き直すか、ルールを無効にするかの二択を迫られます。

## 状況

決定レコードのテンプレートに「確かめていないこと」という節を足しました。決定の前提になっている懸念ごとに 1 項目を書き、各項目には次の 2 組のどちらかを書く必要があります。

- *どう確かめたか*と*何が分かったか*。
- *確かめずに進める理由*と*どうなれば見直すか*。

チェッカーはこれを強制し、どちらの組もない項目、組の片方しかない項目、テンプレートの山括弧のプレースホルダーが残っている項目を失敗にします。

その時点で、この節ができる前に書いた決定レコードがたくさんあり、どれにもこの節はありませんでした。

## 対応

ルールは、この節があるレコードにだけ適用します。

```text
check_unverified_section(record):
    if record.path is the template:
        return []                                  # the template is the example, not a record
    section = find_heading(record, "What we did not verify")
    if section is None:
        return []                                  # written before the rule; not checked
    problems = []
    for item in items(section):
        if has_placeholder(item):
            problems.append("placeholder text left from the template")
        elif not (has_pair(item, "checked", "found") or has_pair(item, "not checked because", "revisit when")):
            problems.append("needs either how-checked + result, or why-not + revisit-when")
    return problems
```

新しいレコードはテンプレートから作るので、この節が入り、チェックの対象になります。古いレコードには手を付けません。テンプレート自体はわざとプレースホルダーだらけにしてあるので、対象から外しています。

```text
$ check-bundle decisions/
decisions/move-backups-offsite.md: "What we did not verify", item 2:
  needs either how-checked + result, or why-not + revisit-when
decisions/adopt-queue.md: "What we did not verify", item 1:
  placeholder text left from the template
2 problems
```

## すべてに適用しない理由

- **古いレコードは、書かれた時点では間違っていなかった**。当時のテンプレートに従っていたからです。いまになって失敗させると、ルールのほうを変えたことを、そのレコードの中身の欠陥として報告することになります。
- **さかのぼって埋めるのは、軽い編集では済まない**。古い決定について「確かめていないこと」を書くには、当時の書き手が何を知っていたかを推し量る必要があります。まとめて片付けると、記録のように見える推測ができあがります。
- **あちこちで失敗するルールは、無効にされやすい**。初めて動かしたときに数百件の問題が出ると、いちばん楽な対処はルールを弱めることです。範囲を絞れば、効かせたい所では厳しいまま保てます。

古いレコードをほかの理由で編集するときに、書き手がこの節を足すのはかまいません。足した時点からチェックの対象になります。

## コストと、向かない場合

- **バンドルの中で形がそろわなくなる**。古いレコードと新しいレコードで形が違うので、読む人もツールも両方を扱う必要があります。どちらの形かは、節があるかどうかで判別できます。
- **「節があるときだけ適用」は、すり抜けられる**。テンプレートを使わずに節なしで書いた新しいレコードは、チェックされません。実際にそうなりました。ルールを入れてから最初の 1 週間に書いた 8 件の決定レコードのうち、3 件には節がなく、一度もチェックされませんでした。それが困るなら、日付かバージョンのキーを使い、ルールより新しいレコードにはこの節を必須にする 2 つ目のルールを足します。

そのルールがないと古いページが実害を生むなら、さかのぼって適用します。`type` がなくてコンシューマーからページが見えない場合（[OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)）、リンク切れ、シークレットの混入などです。これらは書き方の好みの問題ではなく、欠陥です。

## 根拠

これは設計上の判断で、さかのぼって適用した場合に要る作業から導いたものです。さかのぼって適用する方式を実際に試し、結果を測ったわけではありません。

次の数字は、コミットの履歴から測りました。ルールを入れた時点で決定レコードは約 210 件あり、どれにもこの節はなかったので、さかのぼって適用するルールなら、初回の実行ですべてが失敗していたはずです。1 週間後にはレコードは約 220 件になり、節のある 6 件（新しい 8 件のうち 5 件と、古い 1 件）はどれもチェックに合格しました。ルールのあとに書いた 8 件のうち 3 件は節がなく、一度もチェックされませんでした。「古いページをすべて失敗させるルールは、片付けのプロジェクトになるか、無効にされる」という中心の主張は、`reasoned`（推論）のままです。この節そのものと、この節を設ける意味は、[確かめていないことを書き残す](../people/write-down-what-you-did-not-verify.md)で扱っています。導入時に古いコンテンツをどう扱うかも同じ考え方で、[混在したバンドルも有効](../adopt/mixed-bundles-are-valid.md)で説明しています。
