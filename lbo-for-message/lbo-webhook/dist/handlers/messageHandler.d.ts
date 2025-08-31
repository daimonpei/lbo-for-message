import * as line from '@line/bot-sdk';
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
declare function getMessageType(event: LineEvent): MessageType;
declare function generateUserRegistrationUrl(userId: string): string | null;
declare function createUserNotRegisteredMessage(userId: string): line.Message;
declare function handleTextMessage(event: LineEvent, userId: string): Promise<import("aws-lambda").APIGatewayProxyResult | null>;
declare function handleAudioMessage(event: LineEvent, userId: string): Promise<import("aws-lambda").APIGatewayProxyResult>;
declare function handlePostback(event: LineEvent, userId: string): Promise<import("aws-lambda").APIGatewayProxyResult>;
export declare function processMessage(event: LineEvent): Promise<import("aws-lambda").APIGatewayProxyResult | null>;
export { getMessageType, handleTextMessage, handleAudioMessage, handlePostback, createUserNotRegisteredMessage, generateUserRegistrationUrl, };
//# sourceMappingURL=messageHandler.d.ts.map