# LBO（えるぼ）LINE連携サービス - TypeScript版

## 概要
LBOは、LINE BotとKintoneを連携させたメッセージ処理サービスです。AWS Lambda上で動作し、LINEからのメッセージを受信・処理し、Kintoneにデータを保存・取得する機能を提供します。

**🆕 新機能**: TypeScript対応、環境別デプロイ、GitHub Actions CI/CD

## 🚀 推奨版（TypeScript版）

### 技術スタック
- **言語**: TypeScript
- **フレームワーク**: AWS SAM
- **CI/CD**: GitHub Actions
- **認証**: GitHub OIDC
- **テスト**: Jest + TypeScript

### 関数構成

#### 1. lbo-webhook
- **目的**: LINE Webhook受信・処理専用
- **機能**:
  - LINE署名認証
  - メッセージ履歴管理
  - ユーザー情報管理
  - プラグイン関連自動応答
  - 音声認識・感情分析
  - Kintone連携

#### 2. lbo-kintone-plugin
- **目的**: Kintoneプラグインからのメッセージ送信専用
- **機能**:
  - プッシュメッセージ送信
  - 複数ユーザーへの順次送信

#### 3. lbo4kintone
- **目的**: Kintoneプラグイン（Vue.js版）
- **機能**:
  - KintoneプラグインのUI
  - プラグインのアップロード・管理
  - 環境別設定対応

#### 4. shared
- **目的**: 共通ライブラリ
- **機能**:
  - 型定義
  - ユーティリティ関数
  - 定数管理

### 環境別デプロイ

#### ブランチ戦略
- `feature/*` → `dev`環境に自動デプロイ
- `develop` → `stage`環境に自動デプロイ
- `main` → `prod`環境に自動デプロイ

#### 手動デプロイ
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

### 開発コマンド

```bash
# 依存関係インストール
npm install

# ビルド
npm run build

# テスト
npm run test

# リンター
npm run lint

# フォーマット
npm run format

# クリーン
npm run clean

# lbo4kintone関連
npm run lbo4kintone:build    # ビルド
npm run lbo4kintone:serve    # 開発サーバー起動
```

### 環境変数（TypeScript版）

#### lbo-webhook
- `LINE_ACCESS_TOKEN`: LINE Channel Access Token
- `LINE_CHANNEL_SECRET`: LINE Channel Secret
- `KINTONE_SUB_DOMAIN`: Kintoneサブドメイン
- `KINTONE_APP_ID_MESSAGE`: メッセージアプリID
- `KINTONE_APP_ID_IDINFO`: ユーザー情報アプリID
- `KINTONE_API_TOKEN_MESSAGE`: メッセージAPIトークン
- `KINTONE_API_TOKEN_IDINFO`: ユーザー情報APIトークン
- `AWS_REGION`: AWSリージョン

#### lbo-kintone-plugin
- `LINE_ACCESS_TOKEN`: LINE Channel Access Token
- `LINE_CHANNEL_SECRET`: LINE Channel Secret

#### lbo4kintone
- `KINTONE_USERNAME`: Kintoneユーザー名
- `KINTONE_PASSWORD`: Kintoneパスワード
- `KINTONE_DOMAIN`: Kintoneドメイン
- `AWS_REGION`: AWSリージョン

## 🔧 セットアップ

詳細なセットアップ手順は [SETUP.md](./SETUP.md) を参照してください。

### クイックスタート

1. **依存関係インストール**
   ```bash
   npm install
   ```

2. **GitHub OIDC設定**
   ```bash
   ./scripts/setup-github-oidc.sh <AWS_ACCOUNT_ID> <GITHUB_REPO>
   ```

3. **環境設定**
   - `config/environments/` 内の設定ファイルを更新
   - GitHub SecretsにIAMロールARNを設定

4. **デプロイ**
   ```bash
   npm run build
   cd lbo-webhook && npm run deploy:dev
   cd lbo-kintone-plugin && npm run deploy:dev
   ```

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

## 開発ガイド

### ローカル開発
```bash
npm install
npm run build
npm test
npm run local
```

### 環境変数の設定
各環境の設定ファイル（`config/environments/`）またはAWS Systems Manager Parameter Storeで環境変数を設定してください。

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
- GitHub OIDC設定が必要です # CI/CD test
# Test commit for GitHub Actions
