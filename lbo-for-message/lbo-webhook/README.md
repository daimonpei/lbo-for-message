# LBO Webhook Handler

LINE Messaging APIのWebhookエンドポイントとして機能するLambda関数です。

## 機能

- LINE署名認証
- メッセージ受信・処理
- Kintone連携（メッセージ履歴、ユーザー情報）
- プラグイン関連自動応答
- 音声認識・感情分析（AWS Comprehend）

## アーキテクチャ

```
LINE Bot → API Gateway → Lambda Function
                              ↓
                        Kintone API
                              ↓
                        AWS Comprehend
```

## デプロイ方法

### 1. 依存関係のインストール
```bash
npm install
```

### 2. ビルド
```bash
npm run build
```

### 3. デプロイ
```bash
npm run deploy
```

デプロイ時に以下のパラメータが必要です：

#### 基本設定
- `LineAccessToken`: LINE Channel Access Token
- `LineChannelSecret`: LINE Channel Secret
- `KintoneSubDomain`: Kintoneサブドメイン
- `KintoneAppIdMessage`: メッセージアプリID
- `KintoneAppIdIdInfo`: ユーザー情報アプリID
- `KintoneApiTokenMessage`: メッセージAPIトークン
- `KintoneApiTokenIdInfo`: ユーザー情報APIトークン

#### フィールドコード設定（オプション）
- `FieldLineId`: LINE IDフィールドコード（デフォルト: LINEID）
- `FieldMessage`: メッセージフィールドコード（デフォルト: メッセージ）
- `FieldMessageType`: メッセージタイプフィールドコード（デフォルト: メッセージタイプ）
- `FieldCreatedTime`: 作成日時フィールドコード（デフォルト: 作成日時）
- `FieldSpecialKey`: 特殊キーフィールドコード（デフォルト: 特殊キー）
- `FieldSentiment`: 感情分析フィールドコード（デフォルト: 感情分析）
- `FieldUserName`: ユーザー名フィールドコード（デフォルト: ユーザー名）

### 4. LINE Webhook設定
デプロイ後に出力されるWebhook URLをLINE Developersコンソールで設定してください。

## ローカル開発

```bash
npm run local
```

## テスト

```bash
npm test
```

## 環境変数

### 基本設定
| 変数名 | 説明 | 必須 | デフォルト |
|--------|------|------|------------|
| ACCESSTOKEN | LINE Channel Access Token | ○ | - |
| CHANNELSECRET | LINE Channel Secret | ○ | - |
| SUB_DOMAIN | Kintoneサブドメイン | ○ | - |
| APP_ID_MESSAGE | メッセージアプリID | ○ | - |
| APP_ID_IDINFO | ユーザー情報アプリID | ○ | - |
| API_TOKEN_MESSAGE | メッセージAPIトークン | ○ | - |
| API_TOKEN_IDINFO | ユーザー情報APIトークン | ○ | - |

### フィールドコード設定
| 変数名 | 説明 | 必須 | デフォルト |
|--------|------|------|------------|
| FIELD_LINEID | LINE IDフィールドコード | × | LINEID |
| FIELD_MESSAGE | メッセージフィールドコード | × | メッセージ |
| FIELD_MESSAGE_TYPE | メッセージタイプフィールドコード | × | メッセージタイプ |
| FIELD_CREATED_TIME | 作成日時フィールドコード | × | 作成日時 |
| FIELD_SPECIAL_KEY | 特殊キーフィールドコード | × | 特殊キー |
| FIELD_SENTIMENT | 感情分析フィールドコード | × | 感情分析 |
| FIELD_USER_NAME | ユーザー名フィールドコード | × | ユーザー名 |

## フィールドコード設定について

### メッセージアプリの必須フィールド
- **LINE ID**: ユーザーを識別するためのLINE ID
- **メッセージ**: 受信したメッセージの内容
- **メッセージタイプ**: メッセージの種類（text, audio等）
- **作成日時**: メッセージの作成日時
- **特殊キー**: 検索条件として使用（空でないレコードのみ取得）
- **感情分析**: 音声メッセージの感情分析結果（オプション）

### ユーザー情報アプリの必須フィールド
- **LINE ID**: ユーザーを識別するためのLINE ID
- **ユーザー名**: ユーザーの表示名（オプション）
- **作成日時**: ユーザー情報の作成日時

### フィールドコード変更時の注意点
1. **LINEID**: クエリ生成で使用されるため、変更不可
2. **特殊キー**: クエリ生成で使用されるため、変更不可
3. **その他のフィールド**: 環境変数で自由に変更可能

## フィールドタイプの固定構成

### メッセージアプリ
| フィールド | フィールドタイプ | 説明 |
|------------|------------------|------|
| LINE ID | 文字列（1行） | ユーザー識別用 |
| メッセージ | 文字列（複数行） | メッセージ内容 |
| メッセージタイプ | ドロップダウン | text, audio, image等 |
| 作成日時 | 日時 | 作成日時 |
| 特殊キー | 文字列（1行） | 検索条件用 |
| 感情分析 | ドロップダウン | POSITIVE, NEGATIVE, NEUTRAL |

### ユーザー情報アプリ
| フィールド | フィールドタイプ | 説明 |
|------------|------------------|------|
| LINE ID | 文字列（1行） | ユーザー識別用 |
| ユーザー名 | 文字列（1行） | 表示名 |
| 作成日時 | 日時 | 作成日時 | 