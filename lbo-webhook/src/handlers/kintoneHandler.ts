import { KintoneRestAPIClient } from '@kintone/rest-api-client';
import { config } from '../config/environment';

// Kintoneクライアントの初期化（メッセージ用）
const messageClient = new KintoneRestAPIClient({
  baseUrl: `https://${config.kintone.subDomain}`,
  auth: {
    apiToken: config.kintone.apiTokens.message,
  },
});

// Kintoneクライアントの初期化（ユーザー情報用）
const userInfoClient = new KintoneRestAPIClient({
  baseUrl: `https://${config.kintone.subDomain}`,
  auth: {
    apiToken: config.kintone.apiTokens.idInfo,
  },
});

interface MessageData {
  LINEID: string;
  メッセージ: string;
  メッセージタイプ: string;
  感情分析?: string;
  特殊キー?: string;
  トークン?: string;
  カテゴリ?: string;
}

interface IncomingMessageData {
  LINEID: string;
  メッセージ: string;
  メッセージタイプ: string;
  特殊キー: string;
}

interface UserData {
  LINEID: string;
  ユーザー名?: string;
}

interface KintoneRecord {
  [key: string]: {
    value: any;
  };
}

/**
 * Kintoneからメッセージ履歴を取得
 * @param lineId - LINE ID
 * @param limit - 取得件数
 * @returns メッセージ履歴
 */
export async function getMessageHistory(
  lineId: string,
  limit: number = 10
): Promise<KintoneRecord[]> {
  try {
    console.log('Getting message history for:', lineId);

    const params = {
      app: config.kintone.apps.message,
      query: `${config.kintone.fields.lineId} = "${lineId}" and ${config.kintone.fields.specialKey} != "" order by ${config.kintone.fields.createdTime} desc limit ${limit}`,
      fields: [
        '$id',
        config.kintone.fields.lineId,
        config.kintone.fields.message,
        config.kintone.fields.messageType,
        config.kintone.fields.createdTime,
        config.kintone.fields.specialKey,
      ],
    };

    const result = await messageClient.record.getAllRecords(params);
    console.log(`Retrieved ${result.length} message history records`);
    return result;
  } catch (error) {
    console.error('Error getting message history:', error);
    throw error;
  }
}

/**
 * Kintoneからユーザー情報を取得
 * @param lineId - LINE ID
 * @param limit - 取得件数
 * @returns ユーザー情報
 */
export async function getUserInfo(lineId: string, limit: number = 10): Promise<KintoneRecord[]> {
  try {
    console.log('Getting user info for:', lineId);
    console.log('App ID:', config.kintone.apps.idInfo);
    console.log('Field code:', config.kintone.fields.lineId);

    const query = `${config.kintone.fields.lineId} = "${lineId}" limit ${limit}`;
    console.log('Kintone query:', query);

    const params = {
      app: config.kintone.apps.idInfo,
      query: query,
      fields: [
        '$id',
        config.kintone.fields.lineId,
        config.kintone.fields.userName,
        config.kintone.fields.createdTime,
      ],
    };

    const result = await userInfoClient.record.getAllRecords(params);
    console.log(`Retrieved ${result.length} user info records`);
    
    // 各レコードのLINEIDを詳細にログ出力
    result.forEach((record, index) => {
      const recordLineId = record[config.kintone.fields.lineId]?.value;
      console.log(`Record ${index + 1}: LINEID = "${recordLineId}" (searching for "${lineId}")`);
      console.log(`Match: ${recordLineId === lineId}`);
    });
    
    return result;
  } catch (error) {
    console.error('Error getting user info:', error);
    // エラーが発生した場合は空配列を返す（未登録として扱う）
    console.log('Returning empty array due to error - treating as unregistered user');
    return [];
  }
}

/**
 * Kintoneにメッセージを保存
 * @param messageData - 保存するメッセージデータ
 * @returns 保存結果
 */
export async function saveMessage(messageData: MessageData) {
  try {
    console.log('Saving message to Kintone:', messageData);

    const record: KintoneRecord = {
      [config.kintone.fields.lineId]: { value: messageData.LINEID },
      [config.kintone.fields.message]: { value: messageData.メッセージ },
      [config.kintone.fields.messageType]: { value: messageData.メッセージタイプ },
    };

    if (messageData.感情分析) {
      record[config.kintone.fields.sentiment] = { value: messageData.感情分析 };
    }

    if (messageData.特殊キー) {
      record[config.kintone.fields.specialKey] = { value: messageData.特殊キー };
    }

    if (messageData.トークン) {
      record[config.kintone.fields.replyToken] = { value: messageData.トークン };
    }

    if (messageData.カテゴリ) {
      record[config.kintone.fields.category] = { value: messageData.カテゴリ };
    }

    const result = await messageClient.record.addRecord({
      app: config.kintone.apps.message,
      record: record,
    });

    console.log('Message saved successfully:', result);
    return result;
  } catch (error) {
    console.error('Error saving message:', error);
    throw error;
  }
}

/**
 * 受信メッセージをKintoneに保存（ユーザー登録状況に関係なく）
 * @param event - LINEイベント
 * @param userId - ユーザーID
 * @returns 保存結果
 */
export async function saveIncomingMessage(event: any, userId: string) {
  try {
    console.log('Saving incoming message to Kintone:', { event, userId });

    let messageText = '';
    let messageType = 'unknown';

    // メッセージタイプに応じてテキストを取得
    if (event.message) {
      if (event.message.type === 'text') {
        messageText = event.message.text || '';
        messageType = 'text';
      } else if (event.message.type === 'audio') {
        messageText = '[音声メッセージ]';
        messageType = 'audio';
      } else if (event.message.type === 'image') {
        messageText = '[画像メッセージ]';
        messageType = 'image';
      } else {
        messageText = `[${event.message.type}メッセージ]`;
        messageType = event.message.type;
      }
    } else if (event.postback) {
      messageText = event.postback.data || '';
      messageType = 'postback';
    }

    const messageData: IncomingMessageData = {
      LINEID: userId,
      メッセージ: messageText,
      メッセージタイプ: messageType,
      特殊キー: 'incoming' // 受信メッセージであることを示す特殊キー
    };

    const record: KintoneRecord = {
      [config.kintone.fields.lineId]: { value: messageData.LINEID },
      [config.kintone.fields.message]: { value: messageData.メッセージ },
      [config.kintone.fields.messageType]: { value: messageData.メッセージタイプ },
      [config.kintone.fields.specialKey]: { value: messageData.特殊キー },
    };

    const result = await messageClient.record.addRecord({
      app: config.kintone.apps.message,
      record: record,
    });

    console.log('Incoming message saved successfully:', result);
    return result;
  } catch (error) {
    console.error('Error saving incoming message:', error);
    throw error;
  }
}

/**
 * Kintoneにユーザー情報を保存
 * @param userData - 保存するユーザーデータ
 * @returns 保存結果
 */
export async function saveUserInfo(userData: UserData) {
  try {
    console.log('Saving user info to Kintone:', userData);

    const record: KintoneRecord = {
      [config.kintone.fields.lineId]: { value: userData.LINEID },
      [config.kintone.fields.userName]: { value: userData.ユーザー名 || '' },
    };

    const result = await userInfoClient.record.addRecord({
      app: config.kintone.apps.idInfo,
      record: record,
    });

    console.log('User info saved successfully:', result);
    return result;
  } catch (error) {
    console.error('Error saving user info:', error);
    throw error;
  }
}

/**
 * 複数のKintoneアプリから同時にデータを取得
 * @param lineId - LINE ID
 * @returns 取得結果
 */
export async function getMultipleRecords(lineId: string) {
  try {
    console.log('Getting multiple records for:', lineId);

    const [messageHistory, userInfo] = await Promise.all([
      getMessageHistory(lineId),
      getUserInfo(lineId),
    ]);

    return {
      messageHistory,
      userInfo,
    };
  } catch (error) {
    console.error('Error getting multiple records:', error);
    throw error;
  }
}
