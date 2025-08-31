# LBO（えるぼ）プロジェクト総合ガイド

## 📋 プロジェクト概要

LBO（えるぼ）は、LINE BotとKintoneを連携させた包括的なメッセージ処理システムです。AWS Lambda上で動作するTypeScript版のBotサービスと、Vue.js 3で開発されたKintoneプラグイン、LINE LIFFユーザー登録アプリで構成されています。

**🆕 新機能**: TypeScript対応、環境別デプロイ、GitHub Actions CI/CD

## 🏗️ プロジェクト構成

### 1. lbo-for-message（メインサービス）
**場所**: `/lbo-for-message/`  
**技術スタック**: TypeScript, AWS SAM, GitHub Actions

#### 実装されている内容
- **lbo-webhook**: LINE Webhook受信・処理専用Lambda関数
- **lbo-kintone-plugin**: Kintoneプラグインからのメッセージ送信専用Lambda関数
- **shared**: 共通ライブラリ（型定義、ユーティリティ関数、定数管理）
- **lbo-liff**: LINE LIFFユーザー登録アプリ（静的ホスティング）

#### サービスとしてできること
- **LINE署名認証**: セキュアなWebhook受信
- **メッセージ履歴管理**: Kintoneへの自動保存・取得
- **ユーザー情報管理**: LINEユーザー情報の自動管理
- **プラグイン関連自動応答**: Kintoneプラグインからの送信処理
- **音声認識・感情分析**: AWS Comprehendによる高度な分析
- **Kintone連携**: REST APIによる双方向データ同期
- **ユーザー登録フォーム**: LINE LIFFによる簡単なユーザー登録

#### CI/CD仕様
**ブランチ戦略**:
- `feature/*` → `dev`環境に自動デプロイ
- `develop` → `stage`環境に自動デプロイ  
- `main` → `prod`環境に自動デプロイ

**GitHub Actionsワークフロー**:
- `deploy-dev.yml`: 開発環境デプロイ（feature/*ブランチ）
- `deploy-stage.yml`: ステージング環境デプロイ（developブランチ）
- `deploy-prod.yml`: 本番環境デプロイ（mainブランチ）

**認証方式**: GitHub OIDC（IAMロールベース認証）

#### 開発用デプロイ方法
```bash
# 依存関係インストール
npm install

# ビルド
npm run build

# 開発環境デプロイ
cd lbo-webhook && npm run deploy:dev
cd lbo-kintone-plugin && npm run deploy:dev

# ローカル開発
npm run local

# テスト
npm run test

# リンター
npm run lint

# フォーマット
npm run format

# クリーン
npm run clean
```

#### 認証情報の管理
**環境変数化されている認証情報**:
- `LINE_ACCESS_TOKEN`: LINE Channel Access Token
- `LINE_CHANNEL_SECRET`: LINE Channel Secret
- `KINTONE_SUB_DOMAIN`: Kintoneサブドメイン
- `KINTONE_APP_ID_MESSAGE`: メッセージアプリID
- `KINTONE_APP_ID_IDINFO`: ユーザー情報アプリID
- `KINTONE_API_TOKEN_MESSAGE`: メッセージAPIトークン
- `KINTONE_API_TOKEN_IDINFO`: ユーザー情報APIトークン
- `AWS_REGION`: AWSリージョン
- `AWS_ROLE_ARN`: GitHub OIDC用IAMロールARN

**Git管理除外設定**:
- `.env`ファイル（ローカル環境変数）
- `.aws-sam/`ディレクトリ（SAMビルド成果物）
- `node_modules/`（依存関係）

---

### 2. lbo4kintone（Kintoneプラグイン）
**場所**: `/lbo4kintone/`  
**技術スタック**: Vue.js 3, Vue CLI 4.5, Kintone Plugin Packer

#### 実装されている内容
- **Vue.js 3アプリケーション**: モダンなUI/UX
- **Kintoneプラグイン**: アプリ内でのメッセージ送信機能
- **ファイル送信機能**: 画像・ファイルの送信対応
- **テンプレート機能**: 事前定義メッセージの管理
- **送信履歴管理**: 送信ログの自動記録

#### サービスとしてできること
- **テキストメッセージ送信**: プレーンテキストメッセージをLINEユーザーに送信
- **ファイル送信**: 画像やファイルをLINEユーザーに送信
- **複数ファイル送信**: 複数のファイルを同時に送信
- **メッセージテンプレート**: 事前に作成したテンプレートからメッセージを選択
- **送信履歴管理**: 送信したメッセージを別のKintoneアプリに自動記録
- **LINE ID管理**: 送信先のLINE IDを自動取得
- **対象ユーザー選択**: 単一レコード、一覧画面、複数選択での送信

#### CI/CD仕様
**GitHub Actionsワークフロー**:
- `deploy-dev.yml`: 開発環境デプロイ
- `deploy-stage.yml`: ステージング環境デプロイ
- `deploy-prod.yml`: 本番環境デプロイ

**デプロイ方式**: プラグインパッケージ（.zip）の自動生成

#### 開発用デプロイ方法
```bash
# 依存関係インストール
yarn install

# 開発サーバー起動
yarn serve

# 本番ビルド
yarn build

# プラグインパッケージ作成
yarn pack

# Kintoneアップロード
yarn upload

# lbo4kintone関連
npm run lbo4kintone:build    # ビルド
npm run lbo4kintone:serve    # 開発サーバー起動
```

#### 認証情報の管理
**環境変数化されている認証情報**:
- `KINTONE_USERNAME`: Kintoneユーザー名
- `KINTONE_PASSWORD`: Kintoneパスワード
- `KINTONE_DOMAIN`: Kintoneドメイン
- `DROPBOX_API_TOKEN`: ファイル送信用Dropbox APIトークン

**Git管理除外設定**:
- `.env`ファイル（ローカル環境変数）
- `dist/`ディレクトリ（ビルド成果物）
- `plugin.zip`（プラグインパッケージ）
- `node_modules/`（依存関係）

---

## 🔧 必須アプリ構成とフィールドコード

### Kintoneアプリ構成（必須）

#### 1. メインアプリ
**目的**: LINE IDを管理し、プラグインからメッセージ送信対象を特定
**必須フィールド**: `LINEID`（文字列1行）

#### 2. メッセージ履歴アプリ
**目的**: LINEからの受信メッセージと送信メッセージの履歴を保存
**必須フィールド**:
- `LINEID`: ユーザー識別用のLINE ID
- `メッセージ`: メッセージの内容
- `メッセージタイプ`: text, audio, image等
- `作成日時`: メッセージの作成日時
- `特殊キー`: 検索条件用（空でないレコードのみ取得）

#### 3. ユーザー情報アプリ
**目的**: LINEユーザーの基本情報を管理
**必須フィールド**:
- `LINEID`: ユーザー識別用のLINE ID
- `ユーザー名`: ユーザーの表示名
- `作成日時`: ユーザー情報の作成日時

---

## 🚀 クイックスタート

### 1. 環境準備
```bash
# リポジトリクローン
git clone <repository-url>
cd LBO

# 依存関係インストール
cd lbo-for-message && npm install
cd ../lbo4kintone && yarn install
```

### 2. 環境変数設定
```bash
# lbo-for-message
cp lbo-for-message/config/environments/dev.yaml.example lbo-for-message/config/environments/dev.yaml
# dev.yamlを編集して認証情報を設定

# lbo4kintone
cp lbo4kintone/.env.example lbo4kintone/.env
# .envファイルを編集して認証情報を設定
```

### 3. GitHub OIDC設定
```bash
./scripts/setup-github-oidc.sh <AWS_ACCOUNT_ID> <GITHUB_REPO>
```

### 4. 開発環境デプロイ
```bash
# lbo-for-message
cd lbo-for-message
npm run build
cd lbo-webhook && npm run deploy:dev
cd ../lbo-kintone-plugin && npm run deploy:dev

# lbo4kintone
cd ../../lbo4kintone
yarn build
yarn pack
yarn upload
```

### 5. 手動デプロイ（環境別）
```bash
# dev環境
cd lbo-webhook && npm run deploy:dev
cd lbo-kintone-plugin && npm run deploy:dev

# stage環境
cd lbo-webhook && npm run deploy:stage
cd lbo-kintone-plugin && npm run deploy:stage

# prod環境
cd lbo-webhook && npm run deploy:prod
cd lbo-kintone-plugin && npm run deploy:prod

# lbo4kintoneプラグインアップロード
npm run lbo4kintone:upload:dev    # 開発環境
npm run lbo4kintone:upload:stage  # ステージング環境
npm run lbo4kintone:upload:prod   # 本番環境
```

---

## 🔒 セキュリティ考慮事項

### 認証情報の管理
- **環境変数**: すべての認証情報は環境変数として管理
- **Git除外**: `.env`ファイルはGit管理から除外
- **GitHub Secrets**: 本番環境の認証情報はGitHub Secretsで管理
- **OIDC認証**: AWS認証はGitHub OIDCを使用

### セキュリティ機能
- **LINE署名認証**: Webhook受信時の署名検証
- **HTTPS通信**: すべての通信はHTTPS経由
- **IAMロール**: 最小権限の原則に基づくIAMロール設定

---

## 📊 監視・ログ

### ログ管理
- **CloudWatch Logs**: Lambda関数の実行ログ
- **Kintoneログ**: メッセージ履歴とユーザー情報の記録
- **GitHub Actions**: CI/CDパイプラインの実行ログ

### 監視項目
- Lambda関数の実行時間・エラー率
- Kintone API呼び出し回数・レスポンス時間
- LINE Bot API呼び出し回数・エラー率

---

## 🔄 更新・メンテナンス

### 定期メンテナンス
- **依存関係更新**: 月次でのnpm/yarnパッケージ更新
- **セキュリティパッチ**: 定期的なセキュリティ更新
- **パフォーマンス監視**: 週次でのパフォーマンス確認

### バックアップ
- **Kintoneデータ**: 定期的なデータエクスポート
- **設定ファイル**: 環境設定のバックアップ
- **コード**: Gitリポジトリでのバージョン管理

---

## 📞 サポート・トラブルシューティング

### よくある問題
1. **プラグインが表示されない**: プラグインのアップロードと有効化を確認
2. **メッセージ送信が失敗する**: API エンドポイントとLINE Bot設定を確認
3. **ファイル送信が失敗する**: Dropbox APIトークンとファイルサイズを確認
4. **Bot側でメッセージ履歴が取得できない**: フィールドコード設定を確認

### ログ確認方法
```bash
# Lambda関数のログ確認
aws logs tail /aws/lambda/lbo-webhook-dev --follow

# GitHub Actionsのログ確認
# GitHubリポジトリのActionsタブで確認
```

---

## 📁 アーカイブ版（旧版）

### 関数構成

#### 1. lbo-for-message（旧版）
- **目的**: LINEメッセージ受信・処理（統合版）
- **機能**:
  - LINE署名認証
  - メッセージ履歴管理
  - ユーザー情報管理
  - プラグイン関連自動応答
  - 音声認識・感情分析

#### 2. lbo-send-demo（旧版）
- **目的**: 一括メッセージ送信
- **機能**:
  - プッシュメッセージ送信
  - 複数ユーザーへの順次送信

### デプロイ方法（旧版）

#### lbo-for-message
```bash
cd lbo-for-message
sam build
sam deploy
```

#### lbo-send-demo
```bash
cd lbo-send-demo
sam build
sam deploy
```

## アーキテクチャ

### 構成図
```
LINE Bot → AWS API Gateway → Lambda Functions (TypeScript)
                                    ↓
                              Kintone API
                                    ↓
                              AWS Comprehend (音声認識・感情分析)
```

### CI/CDパイプライン
```
GitHub Push → GitHub Actions → AWS SAM Deploy
     ↓              ↓              ↓
  TypeScript    Jest Tests    CloudFormation
     ↓              ↓              ↓
  ESLint/Prettier  Coverage    Lambda Functions
```

## 🔄 バージョン移行について

### TypeScript版の改善点
- **型安全性**: TypeScriptによる型チェック
- **開発効率**: IDE補完、リファクタリング支援
- **環境分離**: dev/stage/prod環境の完全分離
- **CI/CD**: GitHub Actionsによる自動化
- **セキュリティ**: GitHub OIDCによる安全な認証
- **テスト**: Jest + TypeScript対応
- **コード品質**: ESLint + Prettier

### 移行推奨
新規開発・本格運用には**TypeScript版（lbo-webhook、lbo-kintone-plugin、shared）**の使用を推奨します。

## 注意事項
- LINE署名認証が実装されているため、セキュリティ面での配慮がされています
- Kintone APIトークンは適切に管理してください
- AWS Comprehendの利用料金にご注意ください
- 環境別の設定管理を徹底してください
- GitHub OIDC設定が必要です

---

## 📝 ライセンス・著作権

このプロジェクトはプライベートプロジェクトです。  
© 2024 JOYZO Inc. All rights reserved.

---

## 🔗 関連ドキュメント

- [SETUP.md](./lbo-for-message/SETUP.md): 詳細セットアップ手順
- [REFACTORED-STRUCTURE.md](./lbo-for-message/REFACTORED-STRUCTURE.md): リファクタリング構造説明
- [JOYZO_TO_KINTONE_CLIENT_MIGRATION.md](./lbo-for-message/JOYZO_TO_KINTONE_CLIENT_MIGRATION.md): クライアント移行ガイド
