'use strict';

// 汎用的なメッセージセット定義
const messageSets = {
    問い合わせ受付: {
        name: '問い合わせ受付',
        description: 'お問い合わせの受付と自動返信機能',
        triggers: ['問い合わせ', '問合せ', '問い合せ', '問合わせ', '問合'],
        flow: [
            {
                step: 1,
                type: 'trigger',
                message: 'お問い合わせの内容を入力してください',
                nextStep: 2
            },
            {
                step: 2,
                type: 'content_collection',
                field: '問い合わせ内容',
                successMessage: 'お問い合わせありがとうございます！担当者からのご連絡をお待ち下さい',
                nextStep: null
            }
        ]
    }
};

// 後方互換性のため残す（空のオブジェクト）
const messType = {};
const answerType = {};

/*
const message = {
    'type': 'template',
    "altText": "テストテキスト",
    'template':{
      "type": "carousel",
      "actions": [],
      "columns": [
          {
              "thumbnailImageUrl": "https://line-bot-joyzo.s3-ap-northeast-1.amazonaws.com/IMG_8452.JPG",
              "title": "手書きプラグイン",
              "text": "手書きプラグインについて",
              "actions": [
                  {
                      "type": "message",
                      "label": "手書きエリアが表示されない",
                      "text": "内容を確認する"
                  },
                  {
                      "type": "message",
                      "label": "設定ができない",
                      "text": "内容を確認する"
                  }
              ]
          },
          {
            "thumbnailImageUrl": "https://line-bot-joyzo.s3-ap-northeast-1.amazonaws.com/IMG_8452.JPG",
            "title": "一括更新プラグイン",
            "text": "一括更新について",
            "actions": [
                {
                    "type": "message",
                    "label": "一括更新ボタンが表示されない",
                    "text": "内容を確認する"
                },
                {
                    "type": "message",
                    "label": "入力した入力文字を表示",
                    "text": text
                }
            ]
          },
        ]
      }
   };
   */