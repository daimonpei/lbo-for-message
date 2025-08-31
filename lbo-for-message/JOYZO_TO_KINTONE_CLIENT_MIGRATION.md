# joyzo.js から @kintone/rest-api-client への移行

## 🎯 移行概要

joyzo.jsライブラリを廃止し、公式の`@kintone/rest-api-client`に置き換えました。また、フィールドコードを環境変数管理に変更し、各役割で固定のフィールドタイプとして構成しました。

## 📦 変更された依存関係

### 追加されたパッケージ
- `@kintone/rest-api-client`: ^3.0.0

### 削除されたパッケージ
- `kintone-nodejs-sdk`: ^0.1.2
- `joyzo.min.js`: カスタムライブラリ

## 🔄 主な変更点

### 1. パッケージ設定の更新

#### lbo-webhook/package.json
```json
{
  "dependencies": {
    "@kintone/rest-api-client": "^3.0.0",
    // kintone-nodejs-sdk を削除
  }
}
```

#### lbo-kintone-plugin/package.json
```json
{
  "dependencies": {
    "@kintone/rest-api-client": "^3.0.0",
    // kintone-nodejs-sdk を削除
  }
}
```

#### shared/package.json
```json
{
  "dependencies": {
    "@kintone/rest-api-client": "^3.0.0",
    // kintone-nodejs-sdk を削除
  }
}
```

### 2. 共通ライブラリの更新

#### shared/lib/index.js
```javascript
// 変更前
const joyzo = require('./joyzo.min');
module.exports = { joyzo, constants };

// 変更後
const constants = require('./constants');
module.exports = { constants };
```

#### 削除されたファイル
- `shared/lib/joyzo.min.js`

### 3. フィールドコードの環境変数管理

#### 新しい環境変数
```bash
# メッセージアプリのフィールドコード
FIELD_LINEID=LINEID                    # LINE IDフィールドコード
FIELD_MESSAGE=メッセージ                # メッセージフィールドコード
FIELD_MESSAGE_TYPE=メッセージタイプ      # メッセージタイプフィールドコード
FIELD_CREATED_TIME=作成日時             # 作成日時フィールドコード
FIELD_SPECIAL_KEY=特殊キー             # 特殊キーフィールドコード
FIELD_SENTIMENT=感情分析               # 感情分析フィールドコード

# ユーザー情報アプリのフィールドコード
FIELD_USER_NAME=ユーザー名             # ユーザー名フィールドコード
```

#### 環境設定の更新
```javascript
// lbo-webhook/src/config/environment.js
const config = {
  kintone: {
    fields: {
      lineId: process.env.FIELD_LINEID || 'LINEID',
      message: process.env.FIELD_MESSAGE || 'メッセージ',
      messageType: process.env.FIELD_MESSAGE_TYPE || 'メッセージタイプ',
      createdTime: process.env.FIELD_CREATED_TIME || '作成日時',
      specialKey: process.env.FIELD_SPECIAL_KEY || '特殊キー',
      sentiment: process.env.FIELD_SENTIMENT || '感情分析',
      userName: process.env.FIELD_USER_NAME || 'ユーザー名'
    }
  }
};
```

### 4. Kintoneハンドラーの完全書き換え

#### lbo-webhook/src/handlers/kintoneHandler.js

**変更前（joyzo.js使用）:**
```javascript
const { joyzo } = require('../../../shared/lib');

const records = await joyzo.getRecords(
  {
    domain: config.kintone.subDomain,
    headers: {
      'X-Cybozu-API-Token': config.kintone.apiTokens.message
    }
  },
  config.kintone.apps.message,
  `LINEID="${lineId}" and 特殊キー != "" order by 作成日時 desc`,
  limit,
  0,
  []
);
```

**変更後（@kintone/rest-api-client使用）:**
```javascript
const { KintoneRestAPIClient } = require('@kintone/rest-api-client');

const messageClient = new KintoneRestAPIClient({
  baseUrl: `https://${config.kintone.subDomain}.cybozu.com`,
  auth: {
    apiToken: config.kintone.apiTokens.message
  }
});

const params = {
  app: config.kintone.apps.message,
  query: `${config.kintone.fields.lineId} = "${lineId}" and ${config.kintone.fields.specialKey} != "" order by ${config.kintone.fields.createdTime} desc limit ${limit}`,
  fields: [
    '$id', 
    config.kintone.fields.lineId, 
    config.kintone.fields.message, 
    config.kintone.fields.messageType, 
    config.kintone.fields.createdTime, 
    config.kintone.fields.specialKey
  ]
};

const result = await messageClient.record.getAllRecords(params);
```

### 5. 新しい機能

#### 複数APIトークン対応
```javascript
// メッセージ用クライアント
const messageClient = new KintoneRestAPIClient({
  baseUrl: `https://${config.kintone.subDomain}.cybozu.com`,
  auth: { apiToken: config.kintone.apiTokens.message }
});

// ユーザー情報用クライアント
const userInfoClient = new KintoneRestAPIClient({
  baseUrl: `https://${config.kintone.subDomain}.cybozu.com`,
  auth: { apiToken: config.kintone.apiTokens.idInfo }
});
```

#### 並列処理の改善
```javascript
async function getMultipleRecords(lineId) {
  const [messageHistory, userInfo] = await Promise.all([
    getMessageHistory(lineId),
    getUserInfo(lineId)
  ]);
  
  return { messageHistory, userInfo };
}
```

#### 動的フィールドコード対応
```javascript
// レコード保存時の動的フィールドコード使用
const record = {
  [config.kintone.fields.lineId]: { value: messageData.LINEID },
  [config.kintone.fields.message]: { value: messageData.メッセージ },
  [config.kintone.fields.messageType]: { value: messageData.メッセージタイプ },
  [config.kintone.fields.createdTime]: { value: messageData.作成日時 }
};
```

## 🚀 移行の利点

### 1. 公式ライブラリの使用
- サイバーゾーン公式サポート
- 定期的なアップデートとセキュリティ修正
- 豊富なドキュメント

### 2. 型安全性の向上
- TypeScript対応
- より厳密なAPI仕様

### 3. パフォーマンスの改善
- 最新のHTTPクライアント
- より効率的なリクエスト処理

### 4. 保守性の向上
- 標準的なAPIパターン
- より読みやすいコード

### 5. フィールドコードの柔軟性
- 環境変数による動的設定
- デフォルト値による後方互換性
- 各環境でのカスタマイズ可能

## 📋 移行チェックリスト

- [x] 依存関係の更新
- [x] joyzo.jsの削除
- [x] kintoneHandlerの書き換え
- [x] 共通ライブラリの更新
- [x] フィールドコードの環境変数管理
- [x] SAMテンプレートの更新
- [x] ドキュメントの更新

## 🔧 デプロイ手順

### 1. 依存関係のインストール
```bash
cd lbo-webhook
npm install

cd ../lbo-kintone-plugin
npm install
```

### 2. ビルドとデプロイ
```bash
# lbo-webhook
cd lbo-webhook
npm run build
npm run deploy

# lbo-kintone-plugin
cd ../lbo-kintone-plugin
npm run build
npm run deploy
```

## ⚠️ 注意事項（詳細版）

### 1. APIトークンの権限確認

#### 必要な権限
各Kintoneアプリに対して、以下の権限が設定されていることを確認してください：

**メッセージアプリ（APP_ID_MESSAGE）:**
- レコードの読み取り権限
- レコードの追加権限
- レコードの編集権限（必要に応じて）

**ユーザー情報アプリ（APP_ID_IDINFO）:**
- レコードの読み取り権限
- レコードの追加権限
- レコードの編集権限（必要に応じて）

#### 権限確認方法
1. Kintone管理画面にログイン
2. 対象アプリの設定画面に移動
3. 「API トークン」タブを選択
4. 使用中のAPIトークンの権限を確認

#### 権限不足の場合の対処
```javascript
// エラー例
{
  "code": "GAIA_IL23",
  "message": "You do not have permission to access the app."
}

// 対処方法
// 1. APIトークンを再生成
// 2. 適切な権限を設定
// 3. 環境変数を更新
```

### 2. フィールドコードの確認

#### 現在の実装で使用しているフィールド
```javascript
// メッセージアプリ
const messageFields = [
  'LINEID',           // LINE ID（必須）
  'メッセージ',        // メッセージ内容（必須）
  'メッセージタイプ',  // メッセージタイプ（必須）
  '作成日時',         // 作成日時（必須）
  '特殊キー',         // 特殊キー（検索用）
  '感情分析'          // 感情分析結果（音声メッセージ用）
];

// ユーザー情報アプリ
const userInfoFields = [
  'LINEID',           // LINE ID（必須）
  'ユーザー名',       // ユーザー名（任意）
  '作成日時'          // 作成日時（必須）
];
```

#### フィールドコードの確認方法
1. Kintoneアプリの設定画面に移動
2. 「フィールド設定」タブを選択
3. 各フィールドの「フィールドコード」を確認

#### フィールドコードが異なる場合の対処
```javascript
// 現在の実装
const record = {
  LINEID: { value: messageData.LINEID },
  メッセージ: { value: messageData.メッセージ }
};

// フィールドコードが異なる場合の修正例
const record = {
  line_id: { value: messageData.LINEID },      // LINEID → line_id
  message_content: { value: messageData.メッセージ }  // メッセージ → message_content
};
```

### 3. クエリ構文の違い

#### joyzo.js と @kintone/rest-api-client のクエリ構文比較

**joyzo.js（旧）:**
```javascript
// 文字列比較
`LINEID="${lineId}"`

// 複数条件
`LINEID="${lineId}" and 特殊キー != "" order by 作成日時 desc`

// 件数制限
// 第4引数で指定
joyzo.getRecords(config, appId, query, limit, offset, fields)
```

**@kintone/rest-api-client（新）:**
```javascript
// 文字列比較（同じ）
`LINEID = "${lineId}"`

// 複数条件（同じ）
`LINEID = "${lineId}" and 特殊キー != "" order by 作成日時 desc`

// 件数制限（クエリ内で指定）
`LINEID = "${lineId}" and 特殊キー != "" order by 作成日時 desc limit ${limit}`
```

#### よくあるクエリ構文の違い

**日時フィールドの比較:**
```javascript
// joyzo.js
`作成日時 > "2024-01-01T00:00:00Z"`

// @kintone/rest-api-client（同じ）
`作成日時 > "2024-01-01T00:00:00Z"`
```

**複数値の比較:**
```javascript
// joyzo.js
`ステータス in ("完了", "進行中")`

// @kintone/rest-api-client（同じ）
`ステータス in ("完了", "進行中")`
```

**部分一致検索:**
```javascript
// joyzo.js
`メッセージ like "エラー"`

// @kintone/rest-api-client（同じ）
`メッセージ like "エラー"`
```

### 4. エラーハンドリングの違い

#### joyzo.js のエラー処理
```javascript
try {
  const records = await joyzo.getRecords(config, appId, query);
} catch (error) {
  // エラーオブジェクトの構造が不明確
  console.error('Error:', error);
}
```

#### @kintone/rest-api-client のエラー処理
```javascript
try {
  const result = await client.record.getAllRecords(params);
} catch (error) {
  // より詳細なエラー情報
  console.error('Error code:', error.code);
  console.error('Error message:', error.message);
  console.error('Error details:', error.details);
  
  // エラーコードによる分岐処理
  switch (error.code) {
    case 'GAIA_IL23':
      console.error('権限不足エラー');
      break;
    case 'GAIA_IQ01':
      console.error('クエリ構文エラー');
      break;
    default:
      console.error('その他のエラー');
  }
}
```

### 5. レート制限の考慮

#### Kintone REST API の制限
- **リクエスト制限**: 10リクエスト/秒/アプリ
- **同時接続数**: 最大10接続

#### 実装での対応
```javascript
// 並列処理での制限対応
async function getMultipleRecords(lineId) {
  try {
    // Promise.all で並列実行
    const [messageHistory, userInfo] = await Promise.all([
      getMessageHistory(lineId),
      getUserInfo(lineId)
    ]);
    
    return { messageHistory, userInfo };
  } catch (error) {
    // レート制限エラーの場合の再試行
    if (error.code === 'GAIA_IQ01') {
      console.log('レート制限に達しました。少し待機してから再試行します。');
      await new Promise(resolve => setTimeout(resolve, 1000));
      return await getMultipleRecords(lineId);
    }
    throw error;
  }
}
```

### 6. 環境変数の確認

#### 必須環境変数
```bash
# lbo-webhook 用
ACCESSTOKEN=your_line_access_token
CHANNELSECRET=your_line_channel_secret
SUB_DOMAIN=your_kintone_subdomain
APP_ID_MESSAGE=your_message_app_id
APP_ID_IDINFO=your_user_info_app_id
API_TOKEN_MESSAGE=your_message_api_token
API_TOKEN_IDINFO=your_user_info_api_token

# フィールドコード（オプション）
FIELD_LINEID=LINEID
FIELD_MESSAGE=メッセージ
FIELD_MESSAGE_TYPE=メッセージタイプ
FIELD_CREATED_TIME=作成日時
FIELD_SPECIAL_KEY=特殊キー
FIELD_SENTIMENT=感情分析
FIELD_USER_NAME=ユーザー名

# lbo-kintone-plugin 用
ACCESSTOKEN=your_line_access_token
CHANNELSECRET=your_line_channel_secret
```

#### 環境変数の検証
```javascript
// 自動検証機能が実装済み
function validateEnvironment() {
  const missing = requiredEnvVars.filter(envVar => !process.env[envVar]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}
```

### 7. デプロイ後の動作確認

#### 確認項目
1. **LINE Webhook の動作確認**
   - LINEからメッセージを送信
   - Kintoneにレコードが保存されることを確認

2. **Kintoneプラグインの動作確認**
   - プラグインからメッセージ送信APIを呼び出し
   - LINEにメッセージが送信されることを確認

3. **ログの確認**
   - CloudWatchログでエラーがないことを確認
   - 期待通りのログが出力されることを確認

#### トラブルシューティング
```javascript
// デバッグ用のログ出力
console.log('Config:', {
  subDomain: config.kintone.subDomain,
  messageApp: config.kintone.apps.message,
  userInfoApp: config.kintone.apps.idInfo
});

console.log('API Token check:', {
  messageToken: config.kintone.apiTokens.message ? 'Set' : 'Not set',
  userInfoToken: config.kintone.apiTokens.idInfo ? 'Set' : 'Not set'
});

console.log('Field codes:', {
  lineId: config.kintone.fields.lineId,
  message: config.kintone.fields.message,
  specialKey: config.kintone.fields.specialKey
});
```

## 📚 参考資料

- [@kintone/rest-api-client 公式ドキュメント](https://www.npmjs.com/package/@kintone/rest-api-client)
- [Kintone REST API リファレンス](https://developer.cybozu.io/hc/ja/articles/360000313726)
- [Kintone API トークン設定ガイド](https://developer.cybozu.io/hc/ja/articles/360000313726)
- [Kintone フィールド設定ガイド](https://developer.cybozu.io/hc/ja/articles/360000313726) 