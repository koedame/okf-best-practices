---
type: Practice
title: "新しいルールは、既存のすべてのページではなく新しいページに適用する"
description: "決定レコードに「確かめていないこと」の節を必須にしたとき、チェッカーはその節を持つレコードにだけ適用し、古いレコードには手を付けませんでした。既存のページをすべて失敗させる新ルールは、1 つの決定を大掃除のプロジェクトに変えるか、誰も有効にしないルールになります。"
tags: [checks, rules, migration]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/dont-apply-new-rules-retroactively.md
x-okfbp-source-sha256: "1d3f79f7be40f56f21860c9b3138efcf14496c97cbf33e51583d3ddf81250700"
---

# 新しいルールは、既存のすべてのページではなく新しいページに適用する

チェッカーにルールを足すときは、これから書くページに適用されるように範囲を絞ります。ルールができる前に書かれたページが、そのルールのせいで失敗し始めてはいけません。そうしないと、新しいルールの最初の実行でバンドル全体が赤くなります。すると、過去のページを一度にすべて書き直すか、ルールを切るかの二択になります。

## 状況

決定レコードのテンプレートに「確かめていないこと」という節を足しました。決定が拠り所にしている懸念ごとに 1 項目を書き、各項目には次の 2 組のどちらかを入れる必要があります。

- *どう確かめたか*と*何が分かったか*。
- *確かめずに進める理由*と*どうなれば見直すか*。

チェッカーはこれを強制します。どちらの組もない項目、組の片方しかない項目、テンプレートの山括弧のプレースホルダーを埋めずにそのまま残している項目は、失敗にします。

その時点で、この節ができる前に書いた決定レコードがたくさんありました。どれにも、この節はありませんでした。

## 私たちがしたこと

ルールは、節が存在する場所にだけ適用します。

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

新しいレコードはテンプレートから作るので、この節を持ち、チェックされます。古いレコードには手を付けません。テンプレート自体は、わざとプレースホルダーだらけにしてあるので対象外です。

```text
$ check-bundle decisions/
decisions/move-backups-offsite.md: "What we did not verify", item 2:
  needs either how-checked + result, or why-not + revisit-when
decisions/adopt-queue.md: "What we did not verify", item 1:
  placeholder text left from the template
2 problems
```

## すべてに適用しない理由

- **古いレコードは、書かれた時点では間違っていなかった。** 当時のテンプレートに従っていました。今になって失敗させるのは、私たちのルールの変更を、そのレコードの中身の欠陥として報告することになります。
- **さかのぼって埋めるのは、手軽な編集ではない。** 古い決定について「確かめていないこと」を書くには、当時の筆者が何を知っていたかを再構成する必要があります。まとめてやると、レコードに見える推測ができあがります。
- **どこでも失敗するルールは、切られやすい。** 最初の実行で数百件の問題が出ると、いちばん楽な対処はルールを弱めることです。範囲を絞れば、効かせたい所では厳しいままでいられます。

古いレコードを別の理由で編集するときは、筆者がこの節を足してかまいません。そこからはチェックの対象になります。

## コストと、やらないほうがよい場合

- **バンドルに不揃いが生じる。** 古いレコードと新しいレコードで形が違うので、読む人もツールも両方を扱う必要があります。どちらなのかは、節があるかどうかで判別できます。
- **「あるときだけ適用」は、すり抜けられる。** テンプレートを使わずに、この節もなしで書いた新しいレコードは、チェックされません。それが問題なら、日付かバージョンのキーを使って、ルールより新しいレコードに節を必須にする 2 つ目のルールを足します。

古いページがそのルールなしでは実害を生むなら、さかのぼって適用します。`type` がなくてコンシューマーにページが見えない場合（[OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)）、リンク切れ、シークレットなどです。これらは書き方の好みではなく、欠陥です。

## どう確かめたか

これは設計上の決定で、さかのぼって適用した場合に必要になる作業から導いたものです。さかのぼる版を実際に試して結果を測ったわけではありません。この節そのものと、設ける意味については、[確かめていないことを書き残す](../people/write-down-what-you-did-not-verify.md)で扱っています。導入の際に古いコンテンツをどう扱うかについても、同じ考え方を[混在したバンドルも有効](../adopt/mixed-bundles-are-valid.md)で説明しています。
