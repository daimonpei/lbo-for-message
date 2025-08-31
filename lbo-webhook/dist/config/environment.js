"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
exports.validateEnvironment = validateEnvironment;
const requiredEnvVars = [
    'LINE_ACCESS_TOKEN',
    'LINE_CHANNEL_SECRET',
    'KINTONE_SUB_DOMAIN',
    'KINTONE_APP_ID_MESSAGE',
    'KINTONE_APP_ID_IDINFO',
    'KINTONE_API_TOKEN_MESSAGE',
    'KINTONE_API_TOKEN_IDINFO',
    'FIELD_LINEID',
    'FIELD_MESSAGE',
    'FIELD_MESSAGE_TYPE',
    'FIELD_CREATED_TIME',
    'FIELD_SPECIAL_KEY',
    'FIELD_SENTIMENT',
    'FIELD_REPLY_TOKEN',
    'FIELD_CATEGORY',
    'FIELD_USER_NAME',
    'USER_REGISTRATION_FORM_BASE_URL',
    'USER_REGISTRATION_FORM_KEY',
    'USER_REGISTRATION_FORM_FIELD',
    'USER_REGISTRATION_FORM_ENABLED',
];
function validateEnvironment() {
    const missing = requiredEnvVars.filter((envVar) => !process.env[envVar]);
    if (missing.length > 0) {
        throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }
}
exports.config = {
    line: {
        accessToken: process.env['LINE_ACCESS_TOKEN'],
        channelSecret: process.env['LINE_CHANNEL_SECRET'],
    },
    kintone: {
        subDomain: process.env['KINTONE_SUB_DOMAIN'],
        apps: {
            message: process.env['KINTONE_APP_ID_MESSAGE'],
            idInfo: process.env['KINTONE_APP_ID_IDINFO'],
        },
        apiTokens: {
            message: process.env['KINTONE_API_TOKEN_MESSAGE'],
            idInfo: process.env['KINTONE_API_TOKEN_IDINFO'],
        },
        fields: {
            lineId: process.env['FIELD_LINEID'] || 'LINEID',
            message: process.env['FIELD_MESSAGE'] || 'メッセージ',
            messageType: process.env['FIELD_MESSAGE_TYPE'] || 'メッセージタイプ',
            createdTime: process.env['FIELD_CREATED_TIME'] || '作成日時',
            specialKey: process.env['FIELD_SPECIAL_KEY'] || '特殊キー',
            sentiment: process.env['FIELD_SENTIMENT'] || '感情分析',
            replyToken: process.env['FIELD_REPLY_TOKEN'] || 'トークン',
            category: process.env['FIELD_CATEGORY'] || 'カテゴリ',
            userName: process.env['FIELD_USER_NAME'] || 'ユーザー名',
        },
    },
    userRegistration: {
        baseUrl: process.env['USER_REGISTRATION_FORM_BASE_URL'],
        key: process.env['USER_REGISTRATION_FORM_KEY'],
        field: process.env['USER_REGISTRATION_FORM_FIELD'] || 'field_1',
        enabled: process.env['USER_REGISTRATION_FORM_ENABLED'] === 'true',
    },
    aws: {
        region: process.env['AWS_REGION'] || 'ap-northeast-1',
    },
};
//# sourceMappingURL=environment.js.map