import { APIGatewayProxyResult } from 'aws-lambda';
import { Message } from '@line/bot-sdk';
type LineMessage = Message;
declare function sendMessagesToUsers(userIds: string[], message: LineMessage, index?: number): Promise<APIGatewayProxyResult>;
declare function sendMessageToUser(userId: string, message: LineMessage): Promise<APIGatewayProxyResult>;
export declare function executeMessageSend(userIds: string[], message: LineMessage): Promise<APIGatewayProxyResult>;
export { sendMessagesToUsers, sendMessageToUser };
//# sourceMappingURL=lineHandler.d.ts.map