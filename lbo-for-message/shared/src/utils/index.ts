import { LambdaResponse } from '../types';
import { ERROR_MESSAGES, HTTP_STATUS } from '../constants';

// Lambdaレスポンス生成
export const createResponse = (
  statusCode: number,
  body: any,
  headers: Record<string, string> = {}
): LambdaResponse => {
  const defaultHeaders = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  };

  return {
    statusCode,
    headers: { ...defaultHeaders, ...headers },
    body: JSON.stringify(body),
  };
};

// 成功レスポンス
export const createSuccessResponse = (data: any): LambdaResponse => {
  return createResponse(HTTP_STATUS.OK, { success: true, data });
};

// エラーレスポンス
export const createErrorResponse = (
  statusCode: number,
  message: string,
  error?: any
): LambdaResponse => {
  return createResponse(statusCode, {
    success: false,
    message,
    error: error?.message || error,
  });
};

// バリデーションエラーレスポンス
export const createValidationErrorResponse = (message: string): LambdaResponse => {
  return createErrorResponse(HTTP_STATUS.BAD_REQUEST, message);
};

// サーバーエラーレスポンス
export const createServerErrorResponse = (error?: any): LambdaResponse => {
  return createErrorResponse(
    HTTP_STATUS.INTERNAL_SERVER_ERROR,
    ERROR_MESSAGES.UNKNOWN_ERROR,
    error
  );
};

// 環境変数取得（型安全）
export const getEnvironmentVariable = (key: string): string => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Environment variable ${key} is not set`);
  }
  return value;
};

// 環境変数取得（オプショナル）
export const getOptionalEnvironmentVariable = (key: string): string | undefined => {
  return process.env[key];
};

// ログ出力
export const logger = {
  info: (message: string, data?: any) => {
    console.log(`[INFO] ${message}`, data ? JSON.stringify(data) : '');
  },
  error: (message: string, error?: any) => {
    console.error(`[ERROR] ${message}`, error ? JSON.stringify(error) : '');
  },
  warn: (message: string, data?: any) => {
    console.warn(`[WARN] ${message}`, data ? JSON.stringify(data) : '');
  },
  debug: (message: string, data?: any) => {
    if (process.env['NODE_ENV'] === 'development') {
      console.log(`[DEBUG] ${message}`, data ? JSON.stringify(data) : '');
    }
  },
};
