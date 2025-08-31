import crypto from 'crypto';
import { config } from '../config/environment';

/**
 * LINE署名認証
 * @param body - リクエストボディ
 * @param signature - X-Line-Signatureヘッダー
 * @returns 認証結果
 */
export function verifyLineSignature(body: string, signature: string): boolean {
  try {
    const hash = crypto
      .createHmac('sha256', config.line.channelSecret)
      .update(body)
      .digest('base64');

    return hash === signature;
  } catch (error) {
    console.error('Signature verification error:', error);
    return false;
  }
}

/**
 * 接続確認のチェック
 * @param replyToken - リプライトークン
 * @returns 接続確認かどうか
 */
export function isConnectionCheck(replyToken: string): boolean {
  return replyToken === '00000000000000000000000000000000';
}
