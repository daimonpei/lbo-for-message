// ユーザーの会話状態を管理する型定義

export interface ConversationState {
  userId: string;
  currentSet: string | null; // 現在のメッセージセット名
  currentStep: number | null; // 現在のステップ番号
  collectedData: Record<string, any>; // 収集されたデータ
  lastActivity: number; // 最後の活動時間（タイムスタンプ）
}

export interface MessageSetFlow {
  step: number;
  type: 'trigger' | 'content_collection' | 'confirmation' | 'completion';
  message?: string;
  field?: string;
  successMessage?: string;
  nextStep: number | null;
}

export interface MessageSet {
  name: string;
  description: string;
  triggers: string[];
  flow: MessageSetFlow[];
}

export interface MessageSets {
  [key: string]: MessageSet;
} 
// Lambdaレスポンスの型定義
export interface LambdaResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}
