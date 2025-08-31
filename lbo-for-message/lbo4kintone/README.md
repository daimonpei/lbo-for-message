# LBO for Kintone Plugin

## 概要

LBO for Kintoneは、KintoneアプリからLINE Botにメッセージを送信するためのプラグインです。Vue.js 3で開発されており、テキストメッセージとファイル送信の両方をサポートしています。

## 主な機能

### 📝 メッセージ送信機能
- **テキストメッセージ送信**: プレーンテキストメッセージをLINEユーザーに送信
- **ファイル送信**: 画像やファイルをLINEユーザーに送信
- **複数ファイル送信**: 複数のファイルを同時に送信（設定で有効化可能）

### 📋 テンプレート機能
- **メッセージテンプレート**: 事前に作成したテンプレートからメッセージを選択
- **テンプレート管理**: 別のKintoneアプリでテンプレートを管理

### 📊 送信履歴管理
- **送信ログ**: 送信したメッセージを別のKintoneアプリに自動記録
- **LINE ID管理**: 送信先のLINE IDを自動取得

### 🎯 対象ユーザー選択
- **単一レコード**: 詳細画面で選択されたレコードのユーザーに送信
- **一覧画面**: 検索条件に合致する全ユーザーに一括送信
- **複数選択**: 複数のレコードを選択して送信

## 技術仕様

### 開発環境
- **フレームワーク**: Vue.js 3
- **ビルドツール**: Vue CLI 4.5
- **パッケージマネージャー**: npm/yarn
- **Kintone API**: @kintone/rest-api-client
- **UIライブラリ**: SweetAlert2

### 対応環境
- **デスクトップ**: Chrome, Firefox, Safari, Edge
- **モバイル**: iOS Safari, Android Chrome
- **Kintone**: 最新版対応

## 🔧 必須アプリ構成とフィールドコード

**⚠️ 重要**: このプラグインはLBO Botシステムと連携して動作します。以下のアプリ構成とフィールドコードは**必須**です。

### 1. メインアプリ（必須）

**目的**: LINE IDを管理し、プラグインからメッセージ送信対象を特定する

**必須フィールド**:

| フィールド名 | フィールドコード | フィールドタイプ | 説明 | 必須 |
|-------------|----------------|----------------|------|------|
| LINE ID | `LINEID` | 文字列（1行） | ユーザー識別用のLINE ID | ○ |

**重要**: このフィールドコードは**変更不可**です。プラグインが自動的にこのフィールドからLINE IDを取得します。

### 2. メッセージ履歴アプリ（必須）

**目的**: LINEからの受信メッセージと送信メッセージの履歴を保存（Bot側で使用）

**アプリID**: `KINTONE_APP_ID_MESSAGE`（環境変数で設定）

**必須フィールド**:

| フィールド名 | フィールドコード | フィールドタイプ | 説明 | 必須 |
|-------------|----------------|----------------|------|------|
| LINE ID | `LINEID` | 文字列（1行） | ユーザー識別用のLINE ID | ○ |
| メッセージ | `メッセージ` | 文字列（複数行） | メッセージの内容 | ○ |
| メッセージタイプ | `メッセージタイプ` | ドロップダウン | text, audio, image等 | ○ |
| 作成日時 | `作成日時` | 日時 | メッセージの作成日時 | ○ |
| 特殊キー | `特殊キー` | 文字列（1行） | 検索条件用（空でないレコードのみ取得） | ○ |
| 感情分析 | `感情分析` | ドロップダウン | POSITIVE, NEGATIVE, NEUTRAL | × |
| トークン | `トークン` | 文字列（1行） | リプライトークン | × |
| カテゴリ | `カテゴリ` | ドロップダウン | メッセージのカテゴリ分類 | × |

**ドロップダウン設定**:
- **メッセージタイプ**: `text`, `audio`, `image`, `video`, `file`, `location`, `sticker`, `postback`
- **感情分析**: `POSITIVE`, `NEGATIVE`, `NEUTRAL`
- **カテゴリ**: 任意のカテゴリを設定可能

**Bot実装での使用**:
```typescript
// メッセージ履歴取得クエリ（Bot側）
const query = `${config.kintone.fields.lineId} = "${lineId}" and ${config.kintone.fields.specialKey} != "" order by ${config.kintone.fields.createdTime} desc limit ${limit}`;

// 受信メッセージ保存（Bot側）
const record = {
  [config.kintone.fields.lineId]: { value: messageData.LINEID },
  [config.kintone.fields.message]: { value: messageData.メッセージ },
  [config.kintone.fields.messageType]: { value: messageData.メッセージタイプ },
  [config.kintone.fields.specialKey]: { value: 'incoming' }, // 受信メッセージ
};
```

### 3. ユーザー情報アプリ（必須）

**目的**: LINEユーザーの基本情報を管理（Bot側で使用）

**アプリID**: `KINTONE_APP_ID_IDINFO`（環境変数で設定）

**必須フィールド**:

| フィールド名 | フィールドコード | フィールドタイプ | 説明 | 必須 |
|-------------|----------------|----------------|------|------|
| LINE ID | `LINEID` | 文字列（1行） | ユーザー識別用のLINE ID | ○ |
| ユーザー名 | `ユーザー名` | 文字列（1行） | ユーザーの表示名 | × |
| 作成日時 | `作成日時` | 日時 | ユーザー情報の作成日時 | ○ |

**Bot実装での使用**:
```typescript
// ユーザー情報取得クエリ（Bot側）
const query = `${config.kintone.fields.lineId} = "${lineId}" limit ${limit}`;

// ユーザー情報保存（Bot側）
const record = {
  [config.kintone.fields.lineId]: { value: userData.LINEID },
  [config.kintone.fields.userName]: { value: userData.ユーザー名 || '' },
};
```

### 4. メッセージテンプレートアプリ（オプション）

**目的**: 送信メッセージのテンプレートを管理

**アプリID**: `APPS_MESSAGE_TEMPLATE`（プラグイン設定で指定）

**推奨フィールド**:

| フィールド名 | フィールドコード | フィールドタイプ | 説明 |
|-------------|----------------|----------------|------|
| テンプレートタイトル | `テンプレートタイトル` | 文字列（1行） | テンプレートの識別名 |
| メッセージ内容 | `メッセージ内容` | 文字列（複数行） | テンプレートのメッセージ内容 |
| 種別 | `種別` | ドロップダウン | テンプレートのカテゴリ |

### 5. 送信履歴アプリ（オプション）

**目的**: プラグインからの送信履歴を記録

**アプリID**: `APPS_LOG`（プラグイン設定で指定）

**推奨フィールド**:

| フィールド名 | フィールドコード | フィールドタイプ | 説明 |
|-------------|----------------|----------------|------|
| LINE ID | `LINEID` | 文字列（1行） | 送信先のLINE ID |
| メッセージ内容 | `メッセージ内容` | 文字列（複数行） | 送信したメッセージ内容 |
| 送信日時 | `送信日時` | 日時 | 送信日時 |

## 🔗 Botシステムとの連携

### 環境変数設定（Bot側）

Botシステムでは以下の環境変数が必須です：

```bash
# Kintone基本設定
KINTONE_SUB_DOMAIN=your_domain.cybozu.com
KINTONE_APP_ID_MESSAGE=289
KINTONE_APP_ID_IDINFO=290
KINTONE_API_TOKEN_MESSAGE=your_api_token
KINTONE_API_TOKEN_IDINFO=your_api_token

# フィールドコード設定（デフォルト値）
FIELD_LINEID=LINEID
FIELD_MESSAGE=メッセージ
FIELD_MESSAGE_TYPE=メッセージタイプ
FIELD_CREATED_TIME=作成日時
FIELD_SPECIAL_KEY=特殊キー
FIELD_SENTIMENT=感情分析
FIELD_REPLY_TOKEN=トークン
FIELD_CATEGORY=カテゴリ
FIELD_USER_NAME=ユーザー名
```

### フィールドコードの変更について

**変更不可のフィールド**:
- `LINEID`: Bot側のクエリ生成で使用されるため変更不可
- `特殊キー`: Bot側のクエリ生成で使用されるため変更不可

**変更可能なフィールド**:
- その他のフィールドは環境変数で自由に変更可能

### 特殊キーフィールドの重要性

`特殊キー`フィールドは以下の理由で重要です：

1. **受信・送信メッセージの区別**:
   - 受信メッセージ: `incoming`
   - 送信メッセージ: 任意の値

2. **Bot側のクエリ条件**:
   ```typescript
   // 空でないレコードのみ取得
   const query = `${config.kintone.fields.lineId} = "${lineId}" and ${config.kintone.fields.specialKey} != "" order by ${config.kintone.fields.createdTime} desc`;
   ```

## セットアップ手順

### 1. 依存関係のインストール

```bash
# npmを使用する場合
npm install

# yarnを使用する場合
yarn install
```

### 2. 環境変数の設定

`.env`ファイルを作成し、以下の環境変数を設定してください：

```bash
# Kintone認証情報
KINTONE_USERNAME=your_username
KINTONE_PASSWORD=your_password
KINTONE_DOMAIN=your_domain.cybozu.com

# Chrome実行パス（Macの場合）
PUPPETEER_EXECUTABLE_PATH=/Applications/Google Chrome.app/Contents/MacOS/Google Chrome
```

### 3. 開発サーバーの起動

```bash
# 開発モードで起動
yarn serve

# または
npm run serve
```

### 4. ビルドとパッケージング

```bash
# 本番用ビルド
yarn build

# プラグインパッケージの作成
yarn pack

# ビルドとパッケージングを同時実行
yarn develop
```

### 5. Kintoneへのアップロード

```bash
# プラグインをKintoneにアップロード
yarn upload
```

## プラグイン設定

### 基本設定

| 設定項目 | 説明 | 必須 |
|---------|------|------|
| **Dropbox APIトークン** | ファイル送信時に使用するDropbox APIトークン | × |
| **メッセージAPI エンドポイント** | LBO Webhook APIのエンドポイントURL | ○ |

### テンプレート設定

| 設定項目 | 説明 | 必須 |
|---------|------|------|
| **メッセージテンプレートアプリID** | テンプレートを管理するKintoneアプリのID | × |

### 送信履歴設定

| 設定項目 | 説明 | 必須 |
|---------|------|------|
| **メッセージ履歴アプリID** | 送信履歴を記録するKintoneアプリのID | × |
| **メッセージ履歴アプリ LINEID登録フィールド** | LINE IDを記録するフィールドコード | × |
| **メッセージ履歴アプリ メッセージ登録フィールド** | メッセージ内容を記録するフィールドコード | × |

### 表示設定

| 設定項目 | 説明 | デフォルト |
|---------|------|-----------|
| **一覧画面での利用** | 一覧画面でプラグインを表示するかどうか | OFF |

## 使用方法

### 1. プラグインの有効化
1. Kintoneアプリの設定画面に移動
2. 「プラグイン」タブを選択
3. LBO for Kintoneプラグインを有効化
4. 設定画面で必要な項目を設定

### 2. メッセージ送信
1. アプリの詳細画面または一覧画面で「メッセージを送る」ボタンをクリック
2. メッセージを入力またはファイルを選択
3. 「送信」ボタンをクリック

### 3. テンプレート使用
1. 「テンプレートを呼び出す」ボタンをクリック
2. 表示されたテンプレートから選択
3. 必要に応じてメッセージを編集
4. 「送信」ボタンをクリック

## 開発コマンド

```bash
# 依存関係インストール
yarn install

# 開発サーバー起動
yarn serve

# 本番ビルド
yarn build

# リンター実行
yarn lint

# プラグインパッケージ作成
yarn pack

# ビルドとパッケージング
yarn develop

# Kintoneアップロード
yarn upload
```

## トラブルシューティング

### よくある問題

#### 1. プラグインが表示されない
- プラグインが正しくアップロードされているか確認
- アプリの設定でプラグインが有効化されているか確認

#### 2. メッセージ送信が失敗する
- メッセージAPI エンドポイントが正しく設定されているか確認
- LINE Botの設定が正しいか確認
- **必須フィールドが正しく設定されているか確認**

#### 3. ファイル送信が失敗する
- Dropbox APIトークンが正しく設定されているか確認
- ファイルサイズが制限内か確認

#### 4. テンプレートが表示されない
- メッセージテンプレートアプリIDが正しく設定されているか確認
- テンプレートアプリにデータが存在するか確認

#### 5. Bot側でメッセージ履歴が取得できない
- **特殊キーフィールドが正しく設定されているか確認**
- **LINEIDフィールドコードが正しいか確認**
- Bot側の環境変数設定を確認

### フィールドコード確認方法

1. Kintoneアプリの設定画面に移動
2. 「フィールド設定」タブを選択
3. 各フィールドの「フィールドコード」を確認
4. Bot側の環境変数と一致しているか確認

## ライセンス

このプロジェクトはプライベートプロジェクトです。

## サポート

問題や質問がある場合は、開発チームまでお問い合わせください。

## 更新履歴

### v0.1.0
- 初回リリース
- 基本的なメッセージ送信機能
- ファイル送信機能
- テンプレート機能
- 送信履歴機能
