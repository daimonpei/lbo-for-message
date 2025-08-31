import * as line from '@line/bot-sdk';
import { config } from '../config/environment';
import { createSuccessResponse } from '../utils/helpers';
import { APIGatewayProxyResult } from 'aws-lambda';

// LINEクライアントの初期化
const client = new line.Client({
  channelAccessToken: config.line.accessToken,
});

import { Message } from '@line/bot-sdk';

type LineMessage = Message;

/**
 * LINEメッセージの送信
 * @param replyToken - リプライトークン
 * @param message - 送信メッセージ
 * @returns Lambdaレスポンス
 */
export async function sendLineMessage(
  replyToken: string,
  message: LineMessage
): Promise<APIGatewayProxyResult> {
  try {
    console.log('Sending LINE message:', { replyToken, message });

    const response = await client.replyMessage(replyToken, message);
    console.log('LINE message sent successfully:', response);

    return createSuccessResponse();
  } catch (error) {
    console.error('LINE message send error:', error);
    if (error && typeof error === 'object' && 'originalError' in error) {
      const originalError = (error as any).originalError;
      if (originalError && originalError.response) {
        console.error('Response error details:', {
          headers: originalError.response.headers,
          config: originalError.response.config,
          data: originalError.response.data,
        });
      }
    }
    throw error;
  }
}

/**
 * LINEプッシュメッセージの送信
 * @param userId - ユーザーID
 * @param message - 送信メッセージ
 * @returns Lambdaレスポンス
 */
export async function sendPushMessage(
  userId: string,
  message: LineMessage
): Promise<APIGatewayProxyResult> {
  try {
    console.log('Sending push message:', { userId, message });

    const response = await client.pushMessage(userId, message);
    console.log('Push message sent successfully:', response);

    return createSuccessResponse();
  } catch (error) {
    console.error('Push message send error:', error);
    throw error;
  }
}

/**
 * 複数ユーザーへの順次メッセージ送信
 * @param userIds - ユーザーID配列
 * @param message - 送信メッセージ
 * @param index - 現在のインデックス
 * @returns Lambdaレスポンス
 */
export async function sendMessagesToUsers(
  userIds: string[],
  message: LineMessage,
  index: number = 0
): Promise<APIGatewayProxyResult> {
  try {
    if (index >= userIds.length) {
      return createSuccessResponse();
    }

    console.log(`Sending message to user ${index + 1}/${userIds.length}:`, userIds[index]);

    await client.pushMessage(userIds[index]!, message);

    // レート制限を避けるため少し待機
    await new Promise((resolve) => setTimeout(resolve, 100));

    // 次のユーザーに送信
    return await sendMessagesToUsers(userIds, message, index + 1);
  } catch (error) {
    console.error(`Error sending message to user ${index}:`, error);
    throw error;
  }
}
