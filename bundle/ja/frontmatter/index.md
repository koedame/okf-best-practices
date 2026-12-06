# frontmatter

仕様が求める frontmatter のキーは 1 つで、ページにそのほかのどのキーを付けるかは、利用者が決めます。これらのページは、どのキーを必須にしたか、すでに frontmatter を持つページにどう足したか、そして type、description、移行のコミットの周りで何がうまくいかなかったかを扱います。

* [type だけでなく title と description も必須にする](require-three-keys.md) - 仕様が求めるのは type だけですが、インデックスの行は title と description から作られます。自分のバンドルでは 3 つのキーすべてを必須にし、足りないページは、失敗の仕方ごとに違うメッセージで拒否します。
* [既存の frontmatter の上に OKF のキーを足す](add-keys-without-breaking-existing-ones.md) - ツールがすでにページの frontmatter を読んでいるなら、type、title、description を先頭に足し、既存のキーはそのままにします。これで出るバリデーターの通知は受け入れ、キーの名前を変えるのは、仕様が定義するキーと衝突するときだけにします。
* [description は、ページを読んでから書く](write-descriptions-by-reading.md) - 誰も読んでいないテキストから、description を一括で埋めないでください。description は、インデックスの読み手がページを開くかどうかを決める材料なので、間違っていると、読み手を違う場所へ送ります。約 360 の description を、1 ページずつ書きました。
* [type の語彙を小さな表 1 つに固定する](fix-the-type-vocabulary.md) - 仕様は type の値を登録しないので、自分でリストを固定しないと、バンドルは近い意味の語に流れていきます。許可する type を 1 つの表に置き、それ以外は表をメッセージに添えて拒否し、表、書き方のルール、チェックは同じ変更で直します。
* [テンプレートからコピーしたページは type Template のまま残る](template-type-left-behind.md) - テンプレートのファイル自体が type Template のコンセプトだと、そこからコピーしたページは間違った type で始まり、仕様は何も指摘しません。期待する type をディレクトリに結びつけ、チェックには直すべき行を名指しさせてください。
* [frontmatter だけのコミットは、陳腐化したページを隠す](frontmatter-only-commits-hide-stale-pages.md) - ページの日付を最後のコミットで決める陳腐化の検出ツールは、frontmatter を足したコミットを編集として扱うので、本文が古くなったページが候補から外れます。ページの日付は、本文を変えた最後のコミットで決めてください。
