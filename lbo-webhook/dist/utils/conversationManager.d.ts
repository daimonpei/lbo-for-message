import { ConversationState, MessageSet, MessageSets } from '../types';
export declare function getConversationState(userId: string): ConversationState | null;
export declare function setConversationState(userId: string, state: ConversationState): void;
export declare function clearConversationState(userId: string): void;
export declare function checkMessageSetTrigger(text: string, messageSets: MessageSets): string | null;
export declare function getCurrentFlowStep(messageSet: MessageSet, stepNumber: number): MessageSet['flow'][0] | null;
export declare function initializeConversation(userId: string, messageSetName: string): ConversationState;
export declare function updateConversationState(userId: string, updates: Partial<ConversationState>): void;
export declare function cleanupOldConversations(): void;
//# sourceMappingURL=conversationManager.d.ts.map