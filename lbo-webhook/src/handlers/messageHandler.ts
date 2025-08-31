import AWS from 'aws-sdk';
import * as line from '@line/bot-sdk';

import { saveMessage, getUserInfo } from './kintoneHandler';
import { messageSets } from '../constants';
import { sendLineMessage } from './lineHandler';
import { config } from '../config/environment';
import { 
  getConversationState, 
  clearConversationState,
  checkMessageSetTrigger,
  getCurrentFlowStep,
  initializeConversation,
  updateConversationState,
  cleanupOldConversations
} from '../utils/conversationManager';

// AWS Comprehend クライアント
const comprehend = new AWS.Comprehend();

interface LineMessage {
  type: string;
  text?: string;
  id?: string;
}

interface LinePostback {
  data: string;
}

interface LineEvent {
  message?: LineMessage;
  postback?: LinePostback;
  replyToken?: string;
  source: {
    userId: string;
  };
  type: string;
  timestamp: number;
}

type MessageType = 'text' | 'audio' | 'image' | 'postback' | 'unknown';

/**
 * メッセージの種類を判定
 * @param event - LINEイベント
 * @returns メッセージタイプ
 */
function getMessageType(event: LineEvent): MessageType {
  if (event.message) {
    if (event.message.type === 'text') return 'text';
    if (event.message.type === 'audio') return 'audio';
    if (event.message.type === 'image') return 'image';
  }
  if (event.postback) return 'postback';
  return 'unknown';
}

/**
 * ユーザー登録フォームのURLを生成
 * @param userId - ユーザーID
 * @returns 登録フォームURL
 */
function generateUserRegistrationUrl(userId: string): string | null {
  if (!config.userRegistration.enabled) {
    return null;
  }

  return `${config.userRegistration.baseUrl}?key=${config.userRegistration.key}&${config.userRegistration.field}=${userId}`;
}

/**
 * ユーザー未登録時のメッセージを生成
 * @param userId - ユーザーID
 * @returns LINEメッセージ
 */
function createUserNotRegisteredMessage(userId: string): line.Message {
  const registrationUrl = generateUserRegistrationUrl(userId);

  if (!registrationUrl) {
    return {
      type: 'text',
      text: '利用者情報が登録されていません。管理者にお問い合わせください。',
    };
  }

  return {
    type: 'template',
    altText: '利用者情報が登録されていません。登録をお願いします',
    template: {
      type: 'buttons',
      text: '利用者情報が登録されていません。登録をお願いします',
      actions: [
        {
          type: 'uri',
          label: '登録する',
          uri: registrationUrl,
          altUri: {
            desktop: registrationUrl,
          },
        },
      ],
    },
  };
}

/**
 * テキストメッセージの処理
 * @param event - LINEイベント
 * @param userId - ユーザーID
 * @returns 処理結果
 */
async function handleTextMessage(event: LineEvent, userId: string) {
  console.log('=== HANDLE TEXT MESSAGE START ===');
  const text = event.message?.text || '';
  console.log('Processing text message:', text);
  console.log('=== FORCE UPDATE: REMOVED DUPLICATE TRIGGER CHECK ===');

  // 古い会話状態をクリーンアップ
  cleanupOldConversations();

  // 現在の会話状態を取得
  let conversationState = getConversationState(userId);

  // 会話状態がない場合のみ、新しいメッセージセットのトリガーをチェック
  if (!conversationState) {
    console.log('No conversation state, checking triggers for text:', text);
    console.log('Available message sets:', Object.keys(messageSets));
    const triggeredSet = checkMessageSetTrigger(text, messageSets);
    console.log('Triggered set result:', triggeredSet);
    if (triggeredSet) {
      console.log(`Triggered message set: ${triggeredSet}`);
      conversationState = initializeConversation(userId, triggeredSet);
      
      // トリガーメッセージをKintoneに保存
      const messageData = {
        LINEID: userId,
        メッセージ: text,
        メッセージタイプ: 'text',
        特殊キー: 'trigger',
        トークン: event.replyToken || '',
        カテゴリ: triggeredSet,
      };
      await saveMessage(messageData);

      // 最初のステップのメッセージを送信
      const messageSet = messageSets[triggeredSet];
      if (!messageSet) {
        console.error(`Message set not found: ${triggeredSet}`);
        return null;
      }
      
      const firstStep = getCurrentFlowStep(messageSet, 1);
      if (firstStep && firstStep.message) {
        // 会話状態をStep 2に進める
        updateConversationState(userId, {
          currentStep: firstStep.nextStep || 2,
          collectedData: {}
        });
        
        return await sendLineMessage(event.replyToken!, {
          type: 'text',
          text: firstStep.message
        });
      }
    }

  } else {
    console.log('Conversation state exists, skipping trigger check for text:', text);
    console.log('Current conversation state:', {
      currentSet: conversationState.currentSet,
      currentStep: conversationState.currentStep,
      collectedData: conversationState.collectedData
    });
    
    // 既存の会話状態がある場合、次のステップを処理
    const messageSet = messageSets[conversationState.currentSet!];
    if (!messageSet) {
      console.error(`Message set not found: ${conversationState.currentSet}`);
      clearConversationState(userId);
      return null;
    }
    
    const currentStep = getCurrentFlowStep(messageSet, conversationState.currentStep!);
    console.log('Current step from flow:', currentStep);
    
    if (currentStep && currentStep.type === 'content_collection') {
      // コンテンツ収集ステップ
      const fieldName = currentStep.field!;
      conversationState.collectedData[fieldName] = text;
      
      // 会話状態を更新
      updateConversationState(userId, {
        currentStep: currentStep.nextStep || conversationState.currentStep,
        collectedData: conversationState.collectedData
      });
      
      // 収集したデータをKintoneに保存
      const messageData = {
        LINEID: userId,
        メッセージ: text,
        メッセージタイプ: 'text',
        特殊キー: 'content',
        トークン: event.replyToken || '',
        カテゴリ: conversationState.currentSet || '',
        問い合わせ内容: text, // 追加フィールド
      };
      await saveMessage(messageData);

      // 成功メッセージを送信
      if (currentStep.successMessage) {
        // 会話状態をクリア
        clearConversationState(userId);
        
        return await sendLineMessage(event.replyToken!, {
          type: 'text',
          text: currentStep.successMessage
        });
      }
    }
  }

  // 通常のメッセージ処理（会話状態がない場合）
  if (!conversationState) {
    const messageData = {
      LINEID: userId,
      メッセージ: text,
      メッセージタイプ: 'text',
      特殊キー: 'message',
      トークン: event.replyToken || '',
      カテゴリ: '',
    };

    await saveMessage(messageData);

    return await sendLineMessage(event.replyToken!, {
      type: 'text',
      text: 'メッセージを受信しました!!',
    });
  }

  // 会話状態がある場合でも、その会話に関連しないメッセージの場合は通常の処理を行う
  const messageData = {
    LINEID: userId,
    メッセージ: text,
    メッセージタイプ: 'text',
    特殊キー: 'message',
    トークン: event.replyToken || '',
    カテゴリ: conversationState.currentSet || '',
  };

  await saveMessage(messageData);

  return await sendLineMessage(event.replyToken!, {
    type: 'text',
    text: 'メッセージを受信しました!!',
  });
}

/**
 * 音声メッセージの処理
 * @param event - LINEイベント
 * @param userId - ユーザーID
 * @returns 処理結果
 */
async function handleAudioMessage(event: LineEvent, userId: string) {
  console.log('Processing audio message');

  try {
    // 音声認識処理（AWS Transcribe使用）
    const transcribedText = await transcribeAudio(event.message?.id || '');

    // 感情分析（AWS Comprehend使用）
    const sentiment = await analyzeSentiment(transcribedText);

    // 元の実装と同じ: ユーザーが登録済みの場合のみメッセージを保存
    const messageData = {
      LINEID: userId,
      メッセージ: transcribedText,
      メッセージタイプ: 'audio',
      感情分析: sentiment,
      特殊キー: 'audio', // メッセージ履歴の本の均等に登録するための特殊キー
      トークン: event.replyToken || '', // replyTokenを確実に保存
      カテゴリ: '', // カテゴリフィールド
    };

    await saveMessage(messageData);

    return await sendLineMessage(event.replyToken!, {
      type: 'text',
      text: `音声メッセージを認識しました：「${transcribedText}」\n感情分析結果：${sentiment}`,
    });
  } catch (error) {
    console.error('Audio processing error:', error);
    return await sendLineMessage(event.replyToken!, {
      type: 'text',
      text: '音声メッセージの処理中にエラーが発生しました。',
    });
  }
}



/**
 * 音声認識処理
 * @param messageId - メッセージID
 * @returns 認識されたテキスト
 */
async function transcribeAudio(messageId: string): Promise<string> {
  // 実際の実装では、LINEから音声ファイルを取得してAWS Transcribeで処理
  // ここでは簡易的な実装
  console.log('Transcribing audio message:', messageId);
  return '音声認識サンプルテキスト';
}

/**
 * 感情分析処理
 * @param text - 分析対象テキスト
 * @returns 感情分析結果
 */
async function analyzeSentiment(text: string): Promise<string> {
  try {
    const params = {
      LanguageCode: 'ja',
      Text: text,
    };

    const result = await comprehend.detectSentiment(params).promise();
    return result.Sentiment || 'NEUTRAL';
  } catch (error) {
    console.error('Sentiment analysis error:', error);
    return 'NEUTRAL';
  }
}

// フォロー・アンフォロー処理は後回し
/*
async function handleFollow(event: LineEvent, userId: string) {
  console.log('Processing follow event for user:', userId);
  
  // 友だち追加時に登録フォームへの遷移を促す
  const registrationMessage = createUserNotRegisteredMessage(userId);
  return await sendLineMessage(event.replyToken!, registrationMessage);
}

async function handleUnfollow(_event: LineEvent, userId: string) {
  console.log('Processing unfollow event for user:', userId);
  
  // アンフォロー時は何もしない（replyTokenがないため）
  return null;
}
*/

/**
 * ポストバック処理
 * @param event - LINEイベント
 * @param userId - ユーザーID
 * @returns 処理結果
 */
async function handlePostback(event: LineEvent, userId: string) {
  const data = event.postback?.data || '';
  console.log('Processing postback:', data);

  // ポストバックデータをKintoneに保存
  const messageData = {
    LINEID: userId,
    メッセージ: JSON.stringify(event.postback),
    メッセージタイプ: 'postback',
    特殊キー: 'postback',
    トークン: event.replyToken || '',
    カテゴリ: data.includes('cartcancel') ? 'キャンセル' : '',
  };

  await saveMessage(messageData);

  // ポストバックデータに基づく処理
  if (data.includes('cartcancel')) {
    return await sendLineMessage(event.replyToken!, {
      type: 'text',
      text: 'キャンセルしました',
    });
  } else if (data.includes('menuSee')) {
    // メニュー表示処理
    return await sendLineMessage(event.replyToken!, {
      type: 'text',
      text: 'メニューを表示します。',
    });
  }

  return await sendLineMessage(event.replyToken!, {
    type: 'text',
    text: 'ポストバックを受信しました。',
  });
}

/**
 * メインのメッセージ処理
 * @param event - LINEイベント
 * @returns 処理結果
 */
export async function processMessage(event: LineEvent) {
  const userId = event.source.userId;
  const messageType = getMessageType(event);

  console.log('=== PROCESS MESSAGE START ===');
  console.log('Processing message:', { userId, messageType });
  console.log('Event type:', event.type);
  console.log('Message text:', event.message?.text);

  try {
    // テキストメッセージの場合は、ユーザー登録チェックの前にトリガーチェックを実行
    console.log('=== TRIGGER CHECK START ===');
    if (messageType === 'text') {
      const text = event.message?.text || '';
      // 会話状態がない場合のみトリガーチェックを実行
      const conversationState = getConversationState(userId);
      if (!conversationState) {
        console.log('No conversation state, checking triggers for text:', text);
        console.log('Available message sets:', Object.keys(messageSets));
        const triggeredSet = checkMessageSetTrigger(text, messageSets);
        console.log('Triggered set result:', triggeredSet);
        
        if (triggeredSet) {
          console.log(`Triggered message set: ${triggeredSet}`);
          initializeConversation(userId, triggeredSet);
          
          // トリガーメッセージをKintoneに保存
          const messageData = {
            LINEID: userId,
            メッセージ: text,
            メッセージタイプ: 'text',
            特殊キー: 'trigger',
            トークン: event.replyToken || '',
            カテゴリ: triggeredSet,
          };
          await saveMessage(messageData);

          // 最初のステップのメッセージを送信
          const messageSet = messageSets[triggeredSet];
          if (!messageSet) {
            console.error(`Message set not found: ${triggeredSet}`);
            return null;
          }
          
          const firstStep = getCurrentFlowStep(messageSet, 1);
          if (firstStep && firstStep.message) {
            // 会話状態をStep 2に進める
            updateConversationState(userId, {
              currentStep: firstStep.nextStep || 2,
              collectedData: {}
            });
            
            return await sendLineMessage(event.replyToken!, {
              type: 'text',
              text: firstStep.message
            });
          }
        }
      } else {
        console.log('Conversation state exists, skipping trigger check for text:', text);
      }
    } else {
      console.log('Message type is not text, skipping trigger check');
    }
    
    console.log('=== USER REGISTRATION CHECK START ===');
    // LINEIDの登録チェックを確実に実行
    let userInfo = null;
    let isUserRegistered = false;
    
    try {
      userInfo = await getUserInfo(userId);
      console.log('User info retrieved:', userInfo);
      
      // 正確なマッチングでユーザー登録を判定
      isUserRegistered = userInfo && userInfo.length > 0 && 
        userInfo.some(record => record[config.kintone.fields.lineId]?.value === userId);
      
      console.log('User registration check result:', {
        totalRecords: userInfo?.length || 0,
        matchingRecords: userInfo?.filter(record => record[config.kintone.fields.lineId]?.value === userId).length || 0,
        isUserRegistered: isUserRegistered
      });
    } catch (error) {
      console.error('Error checking user registration:', error);
      // エラーが発生した場合は未登録として扱う
      isUserRegistered = false;
    }
    
    // ユーザーが未登録の場合、登録フォームへの遷移を促す
    if (!isUserRegistered) {
      console.log('User not registered, sending registration prompt');
      const registrationMessage = createUserNotRegisteredMessage(userId);
      return await sendLineMessage(event.replyToken!, registrationMessage);
    }
    
    console.log('User is registered, proceeding with message processing');
    
    // ユーザーが登録済みの場合のみ、メッセージ処理を実行
    switch (messageType) {
      case 'text':
        return await handleTextMessage(event, userId);
      case 'audio':
        return await handleAudioMessage(event, userId);
      case 'postback':
        return await handlePostback(event, userId);
      default:
        console.log('Unsupported message type:', messageType);
        return await sendLineMessage(event.replyToken!, {
          type: 'text',
          text: 'このメッセージタイプは現在サポートされていません。',
        });
    }
  } catch (error) {
    console.error('Message processing error:', error);
    throw error;
  }
}

export {
  getMessageType,
  handleTextMessage,
  handleAudioMessage,
  handlePostback,
  createUserNotRegisteredMessage,
  generateUserRegistrationUrl,
};
