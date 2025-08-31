# LBO Kintone Plugin Handler

Kintoneプラグインから呼び出されるLINEメッセージ送信Lambda関数です。

## 機能

- 複数ユーザーへの一括メッセージ送信
- レート制限対応（順次送信）
- 入力データ検証
- エラーハンドリング

## アーキテクチャ

```
Kintone Plugin → API Gateway → Lambda Function
                                       ↓
                                  LINE Messaging API
```

## API仕様

### エンドポイント
`POST /send-message`

### リクエストボディ
```json
{
  "lineId": ["user1", "user2", "user3"],
  "message": {
    "type": "text",
    "text": "送信するメッセージ"
  }
}
```

### レスポンス
```json
{
  "statusCode": 200,
  "body": {
    "result": "completed",
    "totalSent": 3
  }
}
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
- `LineAccessToken`: LINE Channel Access Token
- `LineChannelSecret`: LINE Channel Secret

### 4. Kintoneプラグイン設定
デプロイ後に出力されるAPI URLをKintoneプラグインで設定してください。

## ローカル開発

```bash
npm run local
```

## テスト

```bash
npm test
```

## 環境変数

| 変数名 | 説明 | 必須 |
|--------|------|------|
| ACCESSTOKEN | LINE Channel Access Token | ○ |
| CHANNELSECRET | LINE Channel Secret | ○ |

## 使用例

### JavaScript (Kintoneプラグイン側)
```javascript
const response = await fetch('https://your-api-gateway-url/Prod/send-message', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    lineId: ['U1234567890abcdef'],
    message: {
      type: 'text',
      text: 'テストメッセージ'
    }
  })
});

const result = await response.json();
console.log(result);
``` 