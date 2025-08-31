'use strict';

/**
 * Lambdaレスポンスの作成
 * @param {number} statusCode - HTTPステータスコード
 * @param {object} body - レスポンスボディ
 * @returns {object} Lambdaレスポンス
 */
function createLambdaResponse(statusCode, body) {
  return {
    statusCode,
    headers: { 
      "Content-Type": "application/json"
    },
    body: typeof body === 'string' ? body : JSON.stringify(body)
  };
}

/**
 * 成功レスポンスの作成
 * @param {object} body - レスポンスボディ
 * @returns {object} Lambdaレスポンス
 */
function createSuccessResponse(body = { result: "completed" }) {
  return createLambdaResponse(200, body);
}

/**
 * エラーレスポンスの作成
 * @param {string} message - エラーメッセージ
 * @param {number} statusCode - HTTPステータスコード
 * @returns {object} Lambdaレスポンス
 */
function createErrorResponse(message, statusCode = 400) {
  return createLambdaResponse(statusCode, { error: message });
}

/**
 * 入力データの検証
 * @param {object} data - 検証対象データ
 * @returns {object} 検証結果
 */
function validateInput(data) {
  const errors = [];
  
  if (!data.lineId || !Array.isArray(data.lineId) || data.lineId.length === 0) {
    errors.push('lineId is required and must be a non-empty array');
  }
  
  if (!data.message || typeof data.message !== 'object') {
    errors.push('message is required and must be an object');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

module.exports = {
  createLambdaResponse,
  createSuccessResponse,
  createErrorResponse,
  validateInput
}; 