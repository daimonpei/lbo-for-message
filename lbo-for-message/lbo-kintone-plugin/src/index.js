'use strict';

const { validateEnvironment } = require('./config/environment');
const { validateInput, createErrorResponse } = require('./utils/helpers');
const { executeMessageSend } = require('./handlers/lineHandler');

/**
 * CORSレスポンスを作成
 * @returns {object} CORSレスポンス
 */
function createCorsResponse() {
  return {
    statusCode: 200,
    headers: {
      'Access-Control-Allow-Origin': 'https://lbo-for-takeout.cybozu.com',
      'Access-Control-Allow-Methods': 'POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
      'Access-Control-Max-Age': '86400'
    },
    body: ''
  };
}

/**
 * Lambda関数のメインハンドラー
 * @param {object} event - Lambdaイベント
 * @param {object} context - Lambdaコンテキスト
 * @param {function} callback - コールバック関数
 */
exports.handler = async function(event, context, callback) {
  try {
    // OPTIONSメソッド（プリフライトリクエスト）の処理
    if (event.httpMethod === 'OPTIONS') {
      return callback(null, createCorsResponse());
    }
    
    // 環境変数の検証
    validateEnvironment();
    
    console.log('Received event:', JSON.stringify(event, null, 2));
    
    // リクエストボディの解析
    let body;
    try {
      body = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
    } catch (error) {
      console.error('Failed to parse request body:', error);
      return callback(null, createErrorResponse('Invalid request body', 400));
    }
    
    // 入力データの検証
    const validation = validateInput(body);
    if (!validation.isValid) {
      console.error('Input validation failed:', validation.errors);
      return callback(null, createErrorResponse(`Validation failed: ${validation.errors.join(', ')}`, 400));
    }
    
    const { lineId, message } = body;
    
    // メッセージ送信の実行
    console.log('Processing message send request:', {
      userCount: lineId.length,
      messageType: message.type
    });
    
    const result = await executeMessageSend(lineId, message);
    
    // CORSヘッダーを追加
    if (result.headers) {
      result.headers['Access-Control-Allow-Origin'] = 'https://lbo-for-takeout.cybozu.com';
    } else {
      result.headers = {
        'Access-Control-Allow-Origin': 'https://lbo-for-takeout.cybozu.com'
      };
    }
    
    return callback(null, result);
    
  } catch (error) {
    console.error('Handler error:', error);
    const errorResponse = createErrorResponse(error.message, 500);
    
    // エラーレスポンスにもCORSヘッダーを追加
    if (errorResponse.headers) {
      errorResponse.headers['Access-Control-Allow-Origin'] = 'https://lbo-for-takeout.cybozu.com';
    } else {
      errorResponse.headers = {
        'Access-Control-Allow-Origin': 'https://lbo-for-takeout.cybozu.com'
      };
    }
    
    return callback(null, errorResponse);
  }
}; 