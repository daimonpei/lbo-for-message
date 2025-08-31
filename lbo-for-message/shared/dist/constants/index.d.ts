export declare const ENVIRONMENTS: {
    readonly DEV: "dev";
    readonly STAGE: "stage";
    readonly PROD: "prod";
};
export type Environment = (typeof ENVIRONMENTS)[keyof typeof ENVIRONMENTS];
export declare const HTTP_STATUS: {
    readonly OK: 200;
    readonly BAD_REQUEST: 400;
    readonly UNAUTHORIZED: 401;
    readonly FORBIDDEN: 403;
    readonly NOT_FOUND: 404;
    readonly INTERNAL_SERVER_ERROR: 500;
};
export declare const LINE_EVENTS: {
    readonly MESSAGE: "message";
    readonly FOLLOW: "follow";
    readonly UNFOLLOW: "unfollow";
    readonly JOIN: "join";
    readonly LEAVE: "leave";
};
export declare const LINE_MESSAGE_TYPES: {
    readonly TEXT: "text";
    readonly IMAGE: "image";
    readonly VIDEO: "video";
    readonly AUDIO: "audio";
    readonly FILE: "file";
    readonly LOCATION: "location";
    readonly STICKER: "sticker";
};
export declare const KINTONE_FIELDS: {
    readonly MESSAGE_ID: "message_id";
    readonly USER_ID: "user_id";
    readonly MESSAGE: "message";
    readonly TIMESTAMP: "timestamp";
    readonly EMOTION: "emotion";
    readonly DISPLAY_NAME: "display_name";
    readonly PICTURE_URL: "picture_url";
    readonly STATUS_MESSAGE: "status_message";
    readonly LAST_UPDATED: "last_updated";
};
export declare const AWS_SERVICES: {
    readonly COMPREHEND: "comprehend";
    readonly S3: "s3";
    readonly LAMBDA: "lambda";
};
export declare const ERROR_MESSAGES: {
    readonly INVALID_SIGNATURE: "Invalid LINE signature";
    readonly INVALID_REQUEST: "Invalid request";
    readonly KINTONE_ERROR: "Kintone API error";
    readonly AWS_ERROR: "AWS service error";
    readonly UNKNOWN_ERROR: "Unknown error occurred";
};
export declare const messType: {
    プラグイン: {
        手書き: {
            type: string;
            label: string;
            text: string;
        }[];
        レコード一括更新: {
            type: string;
            label: string;
            text: string;
        }[];
    };
};
export declare const answerType: {
    プラグイン: {
        手書き: string[];
        レコード一括更新: string[];
    };
};
//# sourceMappingURL=index.d.ts.map