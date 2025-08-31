# LBO（えるぼ）LINE連携サービス - セットアップガイド

## 概要

このドキュメントでは、LBO LINE連携サービスのセットアップ手順を説明します。

## 前提条件

- Node.js 18以上
- AWS CLI
- AWS SAM CLI
- Kintoneアカウント
- LINE Developersアカウント

## 1. プロジェクトのセットアップ

### 1.1 リポジトリのクローン

```bash
git clone https://github.com/nonbinbean/lbo-for-message.git
cd lbo-for-message
```

### 1.2 依存関係のインストール

```bash
npm install
```

### 1.3 環境変数の設定

各環境の設定ファイルを編集してください：

- `config/environments/dev.env` - 開発環境
- `config/environments/stage.env` - ステージング環境
- `config/environments/prod.env` - 本番環境

## 2. GitHub OIDC設定（GitHub Actions用）

### 2.1 AWS IAMロールの作成

以下のCloudFormationテンプレートを使用してIAMロールを作成します：

```yaml
AWSTemplateFormatVersion: '2010-09-09'
Description: 'GitHub OIDC Role for LBO'

Parameters:
  GitHubOrg:
    Type: String
    Description: GitHub organization name
    Default: nonbinbean
  
  GitHubRepo:
    Type: String
    Description: GitHub repository name
    Default: lbo-for-message

Resources:
  GitHubOIDCRole:
    Type: AWS::IAM::Role
    Properties:
      RoleName: !Sub '${GitHubOrg}-${GitHubRepo}-github-actions'
      AssumeRolePolicyDocument:
        Version: '2012-10-17'
        Statement:
          - Effect: Allow
            Principal:
              Federated: !Sub 'arn:aws:iam::${AWS::AccountId}:oidc-provider/token.actions.githubusercontent.com'
            Action: sts:AssumeRoleWithWebIdentity
            Condition:
              StringEquals:
                'token.actions.githubusercontent.com:aud': 'sts.amazonaws.com'
              StringLike:
                'token.actions.githubusercontent.com:sub': !Sub 'repo:${GitHubOrg}/${GitHubRepo}:*'
      ManagedPolicyArns:
        - arn:aws:iam::aws:policy/AdministratorAccess
      Policies:
        - PolicyName: SAMDeployPolicy
          PolicyDocument:
            Version: '2012-10-17'
            Statement:
              - Effect: Allow
                Action:
                  - cloudformation:*
                  - s3:*
                  - lambda:*
                  - iam:*
                  - apigateway:*
                  - logs:*
                  - comprehend:*
                  - transcribe:*
                Resource: '*'

Outputs:
  RoleARN:
    Description: 'ARN of the GitHub OIDC role'
    Value: !GetAtt GitHubOIDCRole.Arn
```

### 2.2 GitHub OIDCプロバイダーの設定

```bash
# GitHub OIDCプロバイダーを作成
aws iam create-open-id-connect-provider \
  --url https://token.actions.githubusercontent.com \
  --client-id-list sts.amazonaws.com \
  --thumbprint-list 6938fd4d98bab03faadb97b34396831e3780aea1
```

### 2.3 GitHub Secretsの設定

GitHubリポジトリのSettings > Secrets and variables > Actionsで以下のシークレットを設定してください：

#### 必須シークレット
- `AWS_ROLE_ARN`: AWS IAMロールのARN
- `LINE_ACCESS_TOKEN`: LINE Channel Access Token
- `LINE_CHANNEL_SECRET`: LINE Channel Secret
- `KINTONE_SUB_DOMAIN`: Kintoneサブドメイン
- `KINTONE_APP_ID_MESSAGE`: メッセージアプリID
- `KINTONE_APP_ID_IDINFO`: ユーザー情報アプリID
- `KINTONE_API_TOKEN_MESSAGE`: メッセージAPIトークン
- `KINTONE_API_TOKEN_IDINFO`: ユーザー情報APIトークン

#### フィールドコード設定（オプション）
- `FIELD_LINEID`: LINE IDフィールドコード（デフォルト: LINEID）
- `FIELD_MESSAGE`: メッセージフィールドコード（デフォルト: メッセージ）
- `FIELD_MESSAGE_TYPE`: メッセージタイプフィールドコード（デフォルト: メッセージタイプ）
- `FIELD_CREATED_TIME`: 作成日時フィールドコード（デフォルト: 作成日時）
- `FIELD_SPECIAL_KEY`: 特殊キーフィールドコード（デフォルト: 特殊キー）
- `FIELD_SENTIMENT`: 感情分析フィールドコード（デフォルト: 感情分析）
- `FIELD_REPLY_TOKEN`: トークンフィールドコード（デフォルト: トークン）
- `FIELD_CATEGORY`: カテゴリフィールドコード（デフォルト: カテゴリ）
- `FIELD_USER_NAME`: ユーザー名フィールドコード（デフォルト: ユーザー名）

#### ユーザー登録フォーム設定（オプション）
- `USER_REGISTRATION_FORM_BASE_URL`: ユーザー登録フォームのベースURL
- `USER_REGISTRATION_FORM_KEY`: ユーザー登録フォームのキー
- `USER_REGISTRATION_FORM_FIELD`: ユーザー登録フォームのフィールド名
- `USER_REGISTRATION_FORM_ENABLED`: ユーザー登録フォームの有効/無効

## 3. Kintoneアプリの設定

### 3.1 メッセージ履歴アプリ

以下のフィールドを持つアプリを作成してください：

| フィールド名 | フィールドコード | フィールドタイプ | 必須 |
|-------------|----------------|----------------|------|
| LINE ID | LINEID | 文字列（1行） | ○ |
| メッセージ | メッセージ | 文字列（複数行） | ○ |
| メッセージタイプ | メッセージタイプ | ドロップダウン | ○ |
| 作成日時 | 作成日時 | 日時 | ○ |
| 特殊キー | 特殊キー | 文字列（1行） | ○ |
| 感情分析 | 感情分析 | ドロップダウン | × |
| トークン | トークン | 文字列（1行） | × |
| カテゴリ | カテゴリ | ドロップダウン | × |

### 3.2 ユーザー情報アプリ

以下のフィールドを持つアプリを作成してください：

| フィールド名 | フィールドコード | フィールドタイプ | 必須 |
|-------------|----------------|----------------|------|
| LINE ID | LINEID | 文字列（1行） | ○ |
| ユーザー名 | ユーザー名 | 文字列（1行） | × |
| 作成日時 | 作成日時 | 日時 | ○ |

### 3.3 APIトークンの生成

各アプリでAPIトークンを生成し、適切な権限を設定してください。

## 4. LINE Botの設定

### 4.1 LINE Developersコンソールでの設定

1. LINE Developersコンソールにログイン
2. 新しいチャネルを作成
3. チャネルアクセストークンとチャネルシークレットを取得
4. Webhook URLを設定（デプロイ後に取得可能）

### 4.2 Webhook URLの設定

デプロイ後に出力されるWebhook URLをLINE Developersコンソールで設定してください：

```
https://{API_ID}.execute-api.ap-northeast-1.amazonaws.com/Prod/webhook
```

## 5. デプロイ

### 5.1 手動デプロイ

```bash
# 開発環境
npm run build
cd lbo-webhook && npm run deploy:dev
cd ../lbo-kintone-plugin && npm run deploy:dev

# ステージング環境
cd lbo-webhook && npm run deploy:stage
cd ../lbo-kintone-plugin && npm run deploy:stage

# 本番環境
cd lbo-webhook && npm run deploy:prod
cd ../lbo-kintone-plugin && npm run deploy:prod
```

### 5.2 GitHub Actions自動デプロイ

ブランチ戦略に従って自動デプロイされます：

- `feature/*` → 開発環境に自動デプロイ
- `develop` → ステージング環境に自動デプロイ
- `main` → 本番環境に自動デプロイ

## 6. 動作確認

### 6.1 LINE Botの動作確認

1. LINEアプリでボットを友達追加
2. メッセージを送信
3. Kintoneアプリでメッセージ履歴を確認

### 6.2 Kintoneプラグインの動作確認

1. Kintoneアプリでプラグインを有効化
2. メッセージ送信機能をテスト
3. 送信履歴を確認

## トラブルシューティング

### よくある問題

#### 1. GitHub Actionsでのデプロイ失敗
- AWS_ROLE_ARNが正しく設定されているか確認
- IAMロールの権限が適切か確認
- GitHub OIDCプロバイダーが設定されているか確認

#### 2. LINE Botの応答がない
- Webhook URLが正しく設定されているか確認
- LINE署名認証が有効になっているか確認
- Lambda関数のログを確認

#### 3. Kintone連携エラー
- APIトークンが正しく設定されているか確認
- フィールドコードが正しいか確認
- Kintoneアプリの権限設定を確認

## サポート

問題や質問がある場合は、GitHub Issuesでお問い合わせください。 