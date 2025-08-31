# LBO for Kintone Plugin - セットアップガイド

## 概要

このドキュメントでは、LBO for Kintoneプラグインのセットアップ手順を説明します。

## 前提条件

- Node.js 18以上
- Kintoneアカウント
- GitHubアカウント

## 1. プロジェクトのセットアップ

### 1.1 リポジトリのクローン

```bash
git clone https://github.com/nonbinbean/lbo-for-kintone-plugin.git
cd lbo-for-kintone-plugin
```

### 1.2 依存関係のインストール

```bash
npm install
```

### 1.3 環境変数の設定

`.env`ファイルを作成し、以下の環境変数を設定してください：

```bash
# Kintone認証情報
KINTONE_USERNAME=your_username
KINTONE_PASSWORD=your_password
KINTONE_DOMAIN=your_domain.cybozu.com

# Chrome実行パス（Macの場合）
PUPPETEER_EXECUTABLE_PATH=/Applications/Google Chrome.app/Contents/MacOS/Google Chrome
```

## 2. GitHub OIDC設定（GitHub Actions用）

### 2.1 AWS IAMロールの作成

以下のCloudFormationテンプレートを使用してIAMロールを作成します：

```yaml
AWSTemplateFormatVersion: '2010-09-09'
Description: 'GitHub OIDC Role for LBO Kintone Plugin'

Parameters:
  GitHubOrg:
    Type: String
    Description: GitHub organization name
    Default: nonbinbean
  
  GitHubRepo:
    Type: String
    Description: GitHub repository name
    Default: lbo-for-kintone-plugin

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
- `KINTONE_USERNAME`: Kintoneユーザー名
- `KINTONE_PASSWORD`: Kintoneパスワード
- `KINTONE_DOMAIN`: Kintoneドメイン

## 3. Kintoneアプリの設定

### 3.1 メインアプリ（必須）

LINE IDを管理するメインのKintoneアプリを作成してください：

| フィールド名 | フィールドコード | フィールドタイプ | 必須 |
|-------------|----------------|----------------|------|
| LINE ID | LINEID | 文字列（1行） | ○ |

### 3.2 メッセージテンプレートアプリ（オプション）

メッセージテンプレートを管理するアプリを作成してください：

| フィールド名 | フィールドコード | フィールドタイプ | 説明 |
|-------------|----------------|----------------|------|
| テンプレートタイトル | テンプレートタイトル | 文字列（1行） | テンプレートの識別名 |
| メッセージ内容 | メッセージ内容 | 文字列（複数行） | テンプレートのメッセージ内容 |
| 種別 | 種別 | ドロップダウン | テンプレートのカテゴリ |

### 3.3 送信履歴アプリ（オプション）

送信履歴を記録するアプリを作成してください：

| フィールド名 | フィールドコード | フィールドタイプ | 説明 |
|-------------|----------------|----------------|------|
| LINE ID | LINEID | 文字列（1行） | 送信先のLINE ID |
| メッセージ内容 | メッセージ内容 | 文字列（複数行） | 送信したメッセージ内容 |
| 送信日時 | 送信日時 | 日時 | 送信日時 |

## 4. プラグインの設定

### 4.1 プラグインのアップロード

```bash
# プラグインをビルド
npm run build

# プラグインをパッケージング
npm run pack

# Kintoneにアップロード
npm run upload
```

### 4.2 プラグインの有効化

1. Kintoneアプリの設定画面に移動
2. 「プラグイン」タブを選択
3. LBO for Kintoneプラグインを有効化
4. 設定画面で必要な項目を設定

### 4.3 プラグイン設定項目

| 設定項目 | 説明 | 必須 |
|---------|------|------|
| **Dropbox APIトークン** | ファイル送信時に使用するDropbox APIトークン | × |
| **メッセージAPI エンドポイント** | LBO Webhook APIのエンドポイントURL | ○ |
| **メッセージテンプレートアプリID** | テンプレートを管理するKintoneアプリのID | × |
| **メッセージ履歴アプリID** | 送信履歴を記録するKintoneアプリのID | × |
| **メッセージ履歴アプリ LINEID登録フィールド** | LINE IDを記録するフィールドコード | × |
| **メッセージ履歴アプリ メッセージ登録フィールド** | メッセージ内容を記録するフィールドコード | × |
| **一覧画面での利用** | 一覧画面でプラグインを表示するかどうか | × |

## 5. デプロイ

### 5.1 手動デプロイ

```bash
# 開発環境
npm run build && npm run pack && npm run upload

# または、一括実行
npm run develop
```

### 5.2 GitHub Actions自動デプロイ

ブランチ戦略に従って自動デプロイされます：

- `feature/*` → 開発環境に自動デプロイ
- `develop` → ステージング環境に自動デプロイ
- `main` → 本番環境に自動デプロイ

## 6. 動作確認

### 6.1 プラグインの動作確認

1. Kintoneアプリでプラグインが表示されることを確認
2. 「メッセージを送る」ボタンが表示されることを確認
3. メッセージ送信機能をテスト

### 6.2 テンプレート機能の確認

1. テンプレートアプリにデータを登録
2. 「テンプレートを呼び出す」ボタンをクリック
3. テンプレートが表示されることを確認

### 6.3 送信履歴の確認

1. メッセージを送信
2. 送信履歴アプリで履歴が記録されることを確認

## 7. 開発コマンド

```bash
# 依存関係インストール
npm install

# 開発サーバー起動
npm run serve

# 本番ビルド
npm run build

# リンター実行
npm run lint

# プラグインパッケージ作成
npm run pack

# ビルドとパッケージング
npm run develop

# Kintoneアップロード
npm run upload
```

## トラブルシューティング

### よくある問題

#### 1. プラグインが表示されない
- プラグインが正しくアップロードされているか確認
- アプリの設定でプラグインが有効化されているか確認

#### 2. メッセージ送信が失敗する
- メッセージAPI エンドポイントが正しく設定されているか確認
- LINE Botの設定が正しいか確認
- 必須フィールドが正しく設定されているか確認

#### 3. ファイル送信が失敗する
- Dropbox APIトークンが正しく設定されているか確認
- ファイルサイズが制限内か確認

#### 4. テンプレートが表示されない
- メッセージテンプレートアプリIDが正しく設定されているか確認
- テンプレートアプリにデータが存在するか確認

#### 5. GitHub Actionsでのデプロイ失敗
- AWS_ROLE_ARNが正しく設定されているか確認
- IAMロールの権限が適切か確認
- GitHub OIDCプロバイダーが設定されているか確認

### フィールドコード確認方法

1. Kintoneアプリの設定画面に移動
2. 「フィールド設定」タブを選択
3. 各フィールドの「フィールドコード」を確認
4. プラグイン設定と一致しているか確認

## サポート

問題や質問がある場合は、GitHub Issuesでお問い合わせください。
