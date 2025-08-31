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

interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * 入力データの検証
 * @param data - 検証対象データ
 * @returns 検証結果
 */
export function validateInput(data: any): ValidationResult {
  const errors: string[] = [];

  if (!data.lineId || !Array.isArray(data.lineId) || data.lineId.length === 0) {
    errors.push('lineId is required and must be a non-empty array');
  }

  if (!data.message || typeof data.message !== 'object') {
    errors.push('message is required and must be an object');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
