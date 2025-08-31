import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { validateEnvironment } from './config/environment';
import { verifyLineSignature, isConnectionCheck } from './utils/auth';
import { createSuccessResponse, createErrorResponse, logger } from './utils/shared';
import { processMessage } from './handlers/messageHandler';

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

    // LINE署名認証（一時的に無効化してテスト）
    const signature = event.headers?.['x-line-signature'];
    if (!signature) {
      logger.warn('No signature found, skipping verification for testing');
    } else if (!verifyLineSignature(event.body || '', signature)) {
      logger.error('Signature verification failed');
      return createErrorResponse(401, 'Signature verification failed');
    }

    // リクエストボディの解析
    const body = JSON.parse(event.body || '{}');

    // イベントの存在チェック
    if (!body.events || body.events.length === 0) {
      logger.info('No events in request body');
      return createSuccessResponse({ result: 'no events' });
    }

    const lineEvent = body.events[0];

    // 接続確認の処理
    if (isConnectionCheck(lineEvent.replyToken)) {
      logger.info('Connection check received');
      return createSuccessResponse({ result: 'connect check' });
    }

    // メッセージ処理
    logger.info('=== INDEX.TS: ABOUT TO CALL PROCESS MESSAGE ===');
    logger.info('Processing LINE event:', lineEvent);
    const result = await processMessage(lineEvent);
    logger.info('=== INDEX.TS: PROCESS MESSAGE COMPLETED ===');

    // アンフォローイベントの場合はnullが返される可能性がある
    if (result === null) {
      return createSuccessResponse({ result: 'unfollow processed' });
    }

    return result;
  } catch (error) {
    logger.error('Handler error:', error);
    return createErrorResponse(500, 'Internal server error', error);
  }
};
