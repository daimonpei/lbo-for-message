export interface LineMessage {
    type: string;
    id: string;
    text?: string;
    userId: string;
    timestamp: number;
}
export interface LineUser {
    userId: string;
    displayName: string;
    pictureUrl?: string;
    statusMessage?: string;
}
export interface LineWebhookEvent {
    type: string;
    message?: LineMessage;
    userId?: string;
    replyToken?: string;
    timestamp: number;
}
export interface KintoneRecord {
    [key: string]: {
        value: any;
    };
}
export interface KintoneMessageRecord extends KintoneRecord {
    message_id: {
        value: string;
    };
    user_id: {
        value: string;
    };
    message: {
        value: string;
    };
    timestamp: {
        value: string;
    };
    emotion?: {
        value: string;
    };
}
export interface KintoneUserRecord extends KintoneRecord {
    user_id: {
        value: string;
    };
    display_name: {
        value: string;
    };
    picture_url?: {
        value: string;
    };
    status_message?: {
        value: string;
    };
    last_updated: {
        value: string;
    };
}
export interface ComprehendResult {
    Sentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL' | 'MIXED';
    SentimentScore: {
        Positive: number;
        Negative: number;
        Neutral: number;
        Mixed: number;
    };
}
export interface EnvironmentConfig {
    LINE_ACCESS_TOKEN: string;
    LINE_CHANNEL_SECRET: string;
    KINTONE_SUB_DOMAIN: string;
    KINTONE_APP_ID_MESSAGE: string;
    KINTONE_APP_ID_IDINFO: string;
    KINTONE_API_TOKEN_MESSAGE: string;
    KINTONE_API_TOKEN_IDINFO: string;
    AWS_REGION: string;
}
export interface LambdaEvent {
    body: string;
    headers: {
        [key: string]: string;
    };
    httpMethod: string;
    path: string;
    queryStringParameters?: {
        [key: string]: string;
    };
}
export interface LambdaResponse {
    statusCode: number;
    headers: {
        [key: string]: string;
    };
    body: string;
}
//# sourceMappingURL=index.d.ts.map