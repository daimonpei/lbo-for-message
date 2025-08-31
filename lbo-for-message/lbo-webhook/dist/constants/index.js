"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.answerType = exports.messType = exports.messageSets = void 0;
exports.messageSets = {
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
exports.messType = {};
exports.answerType = {};
//# sourceMappingURL=index.js.map