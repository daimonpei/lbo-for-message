# LBO LIFFユーザー登録アプリ

このディレクトリには、LINE LIFFを利用したユーザー情報登録フォームのサンプルがあります。LINEから呼び出し、取得したLINE IDと入力したユーザー名をkintoneアプリへ登録・更新します。

## 使い方

1. `app.js` 内の定数に、LIFF ID や kintone の設定値を記入します。
2. 追加の登録項目を利用したい場合は、`ADDITIONAL_FIELDS` 環境変数に JSON 文字列でフィールドコードとラベルを指定し、`env.js` を生成してください。
   - 例: `[{"code":"メールアドレス","label":"メール"}]`
3. ファイルをホスティングし、`index.html` にアクセスできるようにします。
4. LINE Bot から未登録ユーザーに対して、`https://<host>/index.html?key=<FORM_KEY>&field_1=<LINE_USER_ID>` の形式でURLを送信します。
5. ユーザーはフォームにユーザー名と追加項目を入力し、「送信」を押すと、kintoneのユーザー情報アプリにレコードが追加または更新されます。

## ホスティングとデプロイ

このLIFFアプリは、AWS S3 上で静的ホスティングすることを想定しています。必要に応じて CloudFront などのCDNを組み合わせて公開してください。

リポジトリには GitHub Actions ワークフロー（`deploy-*.yml`）が用意されており、各環境の S3 バケットへ自動的に `lbo-liff` ディレクトリの内容を同期します。利用するには GitHub Secrets に以下を設定してください。

- `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY`
- `S3_BUCKET_LIFF_DEV`
- `S3_BUCKET_LIFF_STAGE`
- `S3_BUCKET_LIFF_PROD`

## 注意事項

- APIトークンなどの機密情報は、公開される環境に直接記載しないでください。環境変数やサーバーサイドプロキシの利用を検討してください。
- このサンプルは最小限のエラーハンドリングのみ実装しています。実運用では適切なバリデーションやエラー処理を追加してください。
