export interface ConversationState {
    userId: string;
    currentSet: string | null;
    currentStep: number | null;
    collectedData: Record<string, any>;
    lastActivity: number;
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
export interface LambdaResponse {
    statusCode: number;
    headers: Record<string, string>;
    body: string;
}
//# sourceMappingURL=index.d.ts.map