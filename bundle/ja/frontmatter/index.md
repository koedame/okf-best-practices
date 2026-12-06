# frontmatter

仕様が必須にしている frontmatter のキーは 1 つだけで、ほかにどのキーを付けるかは利用者が決めます。この節では、どのキーを必須にしたか、すでに frontmatter があるページにどうキーを足したか、type・description・移行のコミットで何がうまくいかなかったかを扱います。

* [type だけでなく title と description も必須にする](require-three-keys.md) - 仕様が求めるのは type だけですが、インデックスの行は title と description から作られます。自分のバンドルでは 3 つのキーすべてを必須にし、足りないページは、失敗の仕方ごとに違うメッセージで拒否します。
* [既存の frontmatter の上に OKF のキーを足す](add-keys-without-breaking-existing-ones.md) - ツールがすでにページの frontmatter を読んでいるなら、type、title、description を先頭に足し、既存のキーはそのままにします。そのせいで出るバリデーターの通知は受け入れ、キーの名前を変えるのは、仕様が定義するキーと衝突するときだけにします。
* [description は、ページを読んでから書く](write-descriptions-by-reading.md) - 誰も読んでいないテキストから description を一括で埋めないでください。インデックスの読み手は description を見てページを開くかどうかを決めるので、文が間違っていると読み手を違うページへ案内してしまいます。約 360 の description を 1 ページずつ書きました。代わりに各ページの最初の文を取っていたら、182 の決定レコードのうち 179 を、ステータスの行で説明することになっていました。
* [type の語彙を小さな表 1 つに固定する](fix-the-type-vocabulary.md) - 仕様は type の値を登録制にしていないので、自分でリストを固定しないと、バンドルの中に似た意味の語が増えていきます。許可する type を 1 つの表にまとめ、それ以外の値は表をメッセージに添えて拒否し、表・書き方のルール・チェックは同じ変更で直します。
* [テンプレートからコピーしたページは type Template のまま残る](template-type-left-behind.md) - テンプレートのファイル自体が type Template のコンセプトだと、そこからコピーしたページは間違った type のまま始まり、仕様に沿ったチェックでは何も指摘されません。ディレクトリごとに期待する type を決め、チェックのメッセージで直すべき行を示してください。
* [frontmatter だけのコミットで、陳腐化したページが見えなくなる](frontmatter-only-commits-hide-stale-pages.md) - ページの日付を最後のコミットで決める陳腐化の検出器は、frontmatter を足しただけのコミットも編集とみなすので、本文が陳腐化したページが候補から外れます。履歴を再生すると、古い日付の決め方では、移行した日に候補の 36% が外れていました。ページの日付は、本文を変えた最後のコミットで決めてください。
* [ツールが比べる値は frontmatter に、読み手が判断に使う内容は本文に置く](what-moves-to-frontmatter-and-what-stays-in-the-body.md) - 私たちのトレーサビリティのバンドルでは、文書の frontmatter は中央値で 17 行あり、種類による差は小さいので、frontmatter が本文より長くなるのは本文が短い所だけです。ツールが比べる値、たどる値、数える値は frontmatter に、理由と例は本文に置き、どの事実もコピーは 1 つにします。
