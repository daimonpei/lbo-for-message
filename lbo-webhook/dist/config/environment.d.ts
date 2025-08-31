export declare function validateEnvironment(): void;
export declare const config: {
    line: {
        accessToken: string;
        channelSecret: string;
    };
    kintone: {
        subDomain: string;
        apps: {
            message: string;
            idInfo: string;
        };
        apiTokens: {
            message: string;
            idInfo: string;
        };
        fields: {
            lineId: string;
            message: string;
            messageType: string;
            createdTime: string;
            specialKey: string;
            sentiment: string;
            replyToken: string;
            category: string;
            userName: string;
        };
    };
    userRegistration: {
        baseUrl: string;
        key: string;
        field: string;
        enabled: boolean;
    };
    aws: {
        region: string;
    };
};
//# sourceMappingURL=environment.d.ts.map