import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { validateEnvironment } from './config/environment';
import { validateInput, createErrorResponse } from './utils/helpers';
import { executeMessageSend } from './handlers/lineHandler';
import { logger } from './utils/shared';

/**
 * Lambda関数のメインハンドラー
 * @param event - Lambdaイベント
 * @param context - Lambdaコンテキスト
 * @returns Promise<APIGatewayProxyResult>
 */
export const handler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  try {
    // 環境変数の検証
    validateEnvironment();

    logger.info('Received event:', event);

    // リクエストボディの解析
    let body: any;
    try {
      body = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
    } catch (error) {
      logger.error('Failed to parse request body:', error);
      return createErrorResponse('Invalid request body', 400);
    }

    // 入力データの検証
    const validation = validateInput(body);
    if (!validation.isValid) {
      logger.error('Input validation failed:', validation.errors);
      return createErrorResponse(`Validation failed: ${validation.errors.join(', ')}`, 400);
    }

    const { lineId, message } = body;

    // メッセージ送信の実行
    logger.info('Processing message send request:', {
      userCount: lineId.length,
      messageType: message.type,
    });

    const result = await executeMessageSend(lineId, message);

    return result;
  } catch (error) {
    logger.error('Handler error:', error);
    return createErrorResponse('Internal server error', 500);
  }
};
