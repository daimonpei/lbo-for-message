import { APIGatewayProxyResult } from 'aws-lambda';
import { Message } from '@line/bot-sdk';
type LineMessage = Message;
export declare function sendLineMessage(replyToken: string, message: LineMessage): Promise<APIGatewayProxyResult>;
export declare function sendPushMessage(userId: string, message: LineMessage): Promise<APIGatewayProxyResult>;
export declare function sendMessagesToUsers(userIds: string[], message: LineMessage, index?: number): Promise<APIGatewayProxyResult>;
export {};
//# sourceMappingURL=lineHandler.d.ts.map