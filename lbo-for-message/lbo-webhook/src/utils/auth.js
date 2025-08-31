'use strict';

const crypto = require('crypto');
const { config } = require('../config/environment');

/**
 * LINE署名認証
 * @param {string} body - リクエストボディ
 * @param {string} signature - X-Line-Signatureヘッダー
 * @returns {boolean} 認証結果
 */
function verifyLineSignature(body, signature) {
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
 * @param {string} replyToken - リプライトークン
 * @returns {boolean} 接続確認かどうか
 */
function isConnectionCheck(replyToken) {
  return replyToken === '00000000000000000000000000000000';
}

module.exports = {
  verifyLineSignature,
  isConnectionCheck
}; 