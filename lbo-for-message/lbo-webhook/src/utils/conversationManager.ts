import { ConversationState, MessageSet, MessageSets } from '../types';

// インメモリでの会話状態管理（本格運用ではRedis等の外部ストレージを使用）
const conversationStates = new Map<string, ConversationState>();

/**
 * ユーザーの会話状態を取得
 * @param userId - ユーザーID
 * @returns 会話状態
 */
export function getConversationState(userId: string): ConversationState | null {
  return conversationStates.get(userId) || null;
}

/**
 * ユーザーの会話状態を設定
 * @param userId - ユーザーID
 * @param state - 会話状態
 */
export function setConversationState(userId: string, state: ConversationState): void {
  conversationStates.set(userId, state);
}

/**
 * ユーザーの会話状態をクリア
 * @param userId - ユーザーID
 */
export function clearConversationState(userId: string): void {
  conversationStates.delete(userId);
}

/**
 * メッセージセットのトリガーをチェック
 * @param text - 入力テキスト
 * @param messageSets - メッセージセット
 * @returns マッチしたメッセージセット名
 */
export function checkMessageSetTrigger(text: string, messageSets: MessageSets): string | null {
  console.log('checkMessageSetTrigger called with text:', text);
  for (const [setName, messageSet] of Object.entries(messageSets)) {
    console.log(`Checking message set: ${setName}`);
    console.log(`Triggers for ${setName}:`, messageSet.triggers);
    for (const trigger of messageSet.triggers) {
      console.log(`Checking trigger: "${trigger}" against text: "${text}"`);
      if (text.includes(trigger)) {
        console.log(`Match found! Trigger: "${trigger}" in text: "${text}"`);
        return setName;
      }
    }
  }
  console.log('No triggers matched');
  return null;
}

/**
 * メッセージセットの現在のステップを取得
 * @param messageSet - メッセージセット
 * @param stepNumber - ステップ番号
 * @returns フローステップ
 */
export function getCurrentFlowStep(messageSet: MessageSet, stepNumber: number): MessageSet['flow'][0] | null {
  return messageSet.flow.find(step => step.step === stepNumber) || null;
}

/**
 * 会話状態を初期化
 * @param userId - ユーザーID
 * @param messageSetName - メッセージセット名
 * @returns 初期化された会話状態
 */
export function initializeConversation(userId: string, messageSetName: string): ConversationState {
  const state: ConversationState = {
    userId,
    currentSet: messageSetName,
    currentStep: 1,
    collectedData: {},
    lastActivity: Date.now()
  };
  setConversationState(userId, state);
  return state;
}

/**
 * 会話状態を更新
 * @param userId - ユーザーID
 * @param updates - 更新内容
 */
export function updateConversationState(userId: string, updates: Partial<ConversationState>): void {
  const currentState = getConversationState(userId);
  if (currentState) {
    const updatedState = { ...currentState, ...updates, lastActivity: Date.now() };
    setConversationState(userId, updatedState);
  }
}

/**
 * 古い会話状態をクリーンアップ（30分以上経過）
 */
export function cleanupOldConversations(): void {
  const thirtyMinutesAgo = Date.now() - (30 * 60 * 1000);
  for (const [userId, state] of conversationStates.entries()) {
    if (state.lastActivity < thirtyMinutesAgo) {
      conversationStates.delete(userId);
    }
  }
} 