interface MessageData {
    LINEID: string;
    メッセージ: string;
    メッセージタイプ: string;
    感情分析?: string;
    特殊キー?: string;
    トークン?: string;
    カテゴリ?: string;
}
interface UserData {
    LINEID: string;
    ユーザー名?: string;
}
interface KintoneRecord {
    [key: string]: {
        value: any;
    };
}
export declare function getMessageHistory(lineId: string, limit?: number): Promise<KintoneRecord[]>;
export declare function getUserInfo(lineId: string, limit?: number): Promise<KintoneRecord[]>;
export declare function saveMessage(messageData: MessageData): Promise<{
    id: string;
    revision: string;
}>;
export declare function saveIncomingMessage(event: any, userId: string): Promise<{
    id: string;
    revision: string;
}>;
export declare function saveUserInfo(userData: UserData): Promise<{
    id: string;
    revision: string;
}>;
export declare function getMultipleRecords(lineId: string): Promise<{
    messageHistory: KintoneRecord[];
    userInfo: KintoneRecord[];
}>;
export {};
//# sourceMappingURL=kintoneHandler.d.ts.map