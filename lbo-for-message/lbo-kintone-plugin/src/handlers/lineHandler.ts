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
 * 複数ユーザーへの順次メッセージ送信
 * @param userIds - ユーザーID配列
 * @param message - 送信メッセージ
 * @param index - 現在のインデックス
 * @returns Lambdaレスポンス
 */
async function sendMessagesToUsers(
  userIds: string[],
  message: LineMessage,
  index: number = 0
): Promise<APIGatewayProxyResult> {
  try {
    if (index >= userIds.length) {
      console.log('All messages sent successfully');
      return createSuccessResponse({
        result: 'completed',
        totalSent: userIds.length,
      });
    }

    const currentUserId = userIds[index];
    console.log(`Sending message to user ${index + 1}/${userIds.length}:`, currentUserId);

    await client.pushMessage(currentUserId!, message);

    // レート制限を避けるため少し待機
    await new Promise((resolve) => setTimeout(resolve, 100));

    // 次のユーザーに送信
    return await sendMessagesToUsers(userIds, message, index + 1);
  } catch (error) {
    console.error(`Error sending message to user ${index}:`, error);
    throw error;
  }
}

/**
 * 単一ユーザーへのメッセージ送信
 * @param userId - ユーザーID
 * @param message - 送信メッセージ
 * @returns Lambdaレスポンス
 */
async function sendMessageToUser(
  userId: string,
  message: LineMessage
): Promise<APIGatewayProxyResult> {
  try {
    console.log('Sending message to user:', userId);

    const response = await client.pushMessage(userId, message);
    console.log('Message sent successfully:', response);

    return createSuccessResponse({
      result: 'completed',
      userId: userId,
    });
  } catch (error) {
    console.error('Message send error:', error);
    throw error;
  }
}

/**
 * メッセージ送信の実行
 * @param userIds - ユーザーID配列
 * @param message - 送信メッセージ
 * @returns Lambdaレスポンス
 */
export async function executeMessageSend(
  userIds: string[],
  message: LineMessage
): Promise<APIGatewayProxyResult> {
  try {
    console.log('Starting message send process:', {
      userCount: userIds.length,
      messageType: message.type,
    });

    if (userIds.length === 1) {
      return await sendMessageToUser(userIds[0]!, message);
    } else {
      return await sendMessagesToUsers(userIds, message);
    }
  } catch (error) {
    console.error('Execute message send error:', error);
    throw error;
  }
}

export { sendMessagesToUsers, sendMessageToUser };
