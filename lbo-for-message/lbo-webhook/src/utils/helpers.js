'use strict';

const dayjs = require('dayjs');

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
      "X-Line-Status": "OK",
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
 * 日時のフォーマット
 * @param {Date} date - 日付
 * @param {string} format - フォーマット
 * @returns {string} フォーマットされた日時
 */
function formatDateTime(date, format = 'YYYY-MM-DDTHH:mm:ss') {
  return dayjs(date).format(format);
}

/**
 * 過去の日時を取得
 * @param {number} amount - 数値
 * @param {string} unit - 単位（minutes, hours, days等）
 * @param {string} format - フォーマット
 * @returns {string} フォーマットされた日時
 */
function getPastDateTime(amount, unit, format = 'YYYY-MM-DDTHH:mm:ss') {
  return dayjs().subtract(amount, unit).format(format);
}

module.exports = {
  createLambdaResponse,
  createSuccessResponse,
  createErrorResponse,
  formatDateTime,
  getPastDateTime
}; 