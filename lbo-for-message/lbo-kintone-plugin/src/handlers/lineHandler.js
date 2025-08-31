'use strict';

const line = require('@line/bot-sdk');
const { config } = require('../config/environment');
const { createSuccessResponse } = require('../utils/helpers');

// LINEクライアントの初期化
const client = new line.Client({
  channelAccessToken: config.line.accessToken
});

/**
 * 複数ユーザーへの順次メッセージ送信
 * @param {Array<string>} userIds - ユーザーID配列
 * @param {object} message - 送信メッセージ
 * @param {number} index - 現在のインデックス
 * @returns {Promise<object>} Lambdaレスポンス
 */
async function sendMessagesToUsers(userIds, message, index = 0) {
  try {
    if (index >= userIds.length) {
      console.log('All messages sent successfully');
      return createSuccessResponse({
        result: "completed",
        totalSent: userIds.length
      });
    }

    const currentUserId = userIds[index];
    console.log(`Sending message to user ${index + 1}/${userIds.length}:`, currentUserId);
    
    await client.pushMessage(currentUserId, message);
    
    // レート制限を避けるため少し待機
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // 次のユーザーに送信
    return await sendMessagesToUsers(userIds, message, index + 1);
  } catch (error) {
    console.error(`Error sending message to user ${index}:`, error);
    throw error;
  }
}

/**
 * 単一ユーザーへのメッセージ送信
 * @param {string} userId - ユーザーID
 * @param {object} message - 送信メッセージ
 * @returns {Promise<object>} Lambdaレスポンス
 */
async function sendMessageToUser(userId, message) {
  try {
    console.log('Sending message to user:', userId);
    
    const response = await client.pushMessage(userId, message);
    console.log('Message sent successfully:', response);
    
    return createSuccessResponse({
      result: "completed",
      userId: userId
    });
  } catch (error) {
    console.error('Message send error:', error);
    throw error;
  }
}

/**
 * メッセージ送信の実行
 * @param {Array<string>} userIds - ユーザーID配列
 * @param {object} message - 送信メッセージ
 * @returns {Promise<object>} Lambdaレスポンス
 */
async function executeMessageSend(userIds, message) {
  try {
    console.log('Starting message send process:', {
      userCount: userIds.length,
      messageType: message.type
    });
    
    if (userIds.length === 1) {
      return await sendMessageToUser(userIds[0], message);
    } else {
      return await sendMessagesToUsers(userIds, message);
    }
  } catch (error) {
    console.error('Execute message send error:', error);
    throw error;
  }
}

module.exports = {
  sendMessagesToUsers,
  sendMessageToUser,
  executeMessageSend
}; 