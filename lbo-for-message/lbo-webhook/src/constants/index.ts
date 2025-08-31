import { MessageSets } from '../types';

// メッセージセット定数
export const messageSets: MessageSets = {
  問い合わせ受付: {
    name: '問い合わせ受付',
    description: 'お問い合わせの受付と自動返信機能',
    triggers: ['問い合わせ', '問合せ', '問い合せ', '問合わせ', '問合'],
    flow: [
      {
        step: 1,
        type: 'trigger' as const,
        message: 'お問い合わせの内容を入力してください',
        nextStep: 2
      },
      {
        step: 2,
        type: 'content_collection' as const,
        field: '問い合わせ内容',
        successMessage: 'お問い合わせありがとうございます！担当者からのご連絡をお待ち下さい',
        nextStep: null
      }
    ]
  }
};

// メッセージタイプ定数（後方互換性のため残す）
export const messType = {
  // プラグイン関連の文言は削除
};

// 回答タイプ定数（後方互換性のため残す）
export const answerType = {
  // プラグイン関連の文言は削除
}; 