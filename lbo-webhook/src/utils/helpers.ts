import dayjs from 'dayjs';
import { APIGatewayProxyResult } from 'aws-lambda';

/**
 * Lambdaレスポンスの作成
 * @param statusCode - HTTPステータスコード
 * @param body - レスポンスボディ
 * @returns Lambdaレスポンス
 */
export function createLambdaResponse(statusCode: number, body: any): APIGatewayProxyResult {
  return {
    statusCode,
    headers: {
      'X-Line-Status': 'OK',
      'Content-Type': 'application/json',
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  };
}

/**
 * 成功レスポンスの作成
 * @param body - レスポンスボディ
 * @returns Lambdaレスポンス
 */
export function createSuccessResponse(body: any = { result: 'completed' }): APIGatewayProxyResult {
  return createLambdaResponse(200, body);
}

/**
 * エラーレスポンスの作成
 * @param message - エラーメッセージ
 * @param statusCode - HTTPステータスコード
 * @returns Lambdaレスポンス
 */
export function createErrorResponse(
  message: string,
  statusCode: number = 400
): APIGatewayProxyResult {
  return createLambdaResponse(statusCode, { error: message });
}

/**
 * 日時のフォーマット
 * @param date - 日付
 * @param format - フォーマット
 * @returns フォーマットされた日時
 */
export function formatDateTime(date: Date, format: string = 'YYYY-MM-DDTHH:mm:ss'): string {
  return dayjs(date).format(format);
}

/**
 * 過去の日時を取得
 * @param amount - 数値
 * @param unit - 単位（minutes, hours, days等）
 * @param format - フォーマット
 * @returns フォーマットされた日時
 */
export function getPastDateTime(
  amount: number,
  unit: string,
  format: string = 'YYYY-MM-DDTHH:mm:ss'
): string {
  return dayjs()
    .subtract(amount, unit as any)
    .format(format);
}
