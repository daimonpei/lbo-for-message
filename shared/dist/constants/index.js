"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.answerType = exports.messType = exports.ERROR_MESSAGES = exports.AWS_SERVICES = exports.KINTONE_FIELDS = exports.LINE_MESSAGE_TYPES = exports.LINE_EVENTS = exports.HTTP_STATUS = exports.ENVIRONMENTS = void 0;
exports.ENVIRONMENTS = {
    DEV: 'dev',
    STAGE: 'stage',
    PROD: 'prod',
};
exports.HTTP_STATUS = {
    OK: 200,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    INTERNAL_SERVER_ERROR: 500,
};
exports.LINE_EVENTS = {
    MESSAGE: 'message',
    FOLLOW: 'follow',
    UNFOLLOW: 'unfollow',
    JOIN: 'join',
    LEAVE: 'leave',
};
exports.LINE_MESSAGE_TYPES = {
    TEXT: 'text',
    IMAGE: 'image',
    VIDEO: 'video',
    AUDIO: 'audio',
    FILE: 'file',
    LOCATION: 'location',
    STICKER: 'sticker',
};
exports.KINTONE_FIELDS = {
    MESSAGE_ID: 'message_id',
    USER_ID: 'user_id',
    MESSAGE: 'message',
    TIMESTAMP: 'timestamp',
    EMOTION: 'emotion',
    DISPLAY_NAME: 'display_name',
    PICTURE_URL: 'picture_url',
    STATUS_MESSAGE: 'status_message',
    LAST_UPDATED: 'last_updated',
};
exports.AWS_SERVICES = {
    COMPREHEND: 'comprehend',
    S3: 's3',
    LAMBDA: 'lambda',
};
exports.ERROR_MESSAGES = {
    INVALID_SIGNATURE: 'Invalid LINE signature',
    INVALID_REQUEST: 'Invalid request',
    KINTONE_ERROR: 'Kintone API error',
    AWS_ERROR: 'AWS service error',
    UNKNOWN_ERROR: 'Unknown error occurred',
};
exports.messType = {
    プラグイン: {
        手書き: [
            {
                "type": "message",
                "label": "モバイル表示だと添付ファイルとして表示され手書きができません。",
                "text": "手書き_0_回答待ち"
            },
            {
                "type": "message",
                "label": "Chromeで手書きを行うとスクロールしてしまう。",
                "text": "手書き_1_回答待ち"
            },
            {
                "type": "message",
                "label": "【初期化通信に失敗しました】の表示となり、設定が出来ません。",
                "text": "手書き_2_回答待ち"
            },
        ],
        レコード一括更新: [
            {
                "type": "message",
                "label": "ユーザー選択フィールドが更新できない。",
                "text": "レコード一括更新_0_回答待ち"
            },
            {
                "type": "message",
                "label": "「入力内容が正しくありません」とエラーになります。",
                "text": "レコード一括更新_1_回答待ち"
            },
        ],
    }
};
exports.answerType = {
    プラグイン: {
        手書き: [
            '以下についてご確認いただけますでしょうか？ \
      １．レコードは保存済みの状態でしょうか？ \
      手書き２プラグインは、保存済みレコードの詳細画面で手書きができる仕様となっております。 \
      そのため、編集の状態では手書きスペースは表示されません。 \
      ２．モバイル対応版に差し替えされていますでしょうか？ \
      7/12(金)にアップデートによりモバイル対応いたしましたが、 \
      それ以前にダウンロードしていたユーザー様に関しましては、再度ダウンロードが必要となります。 \
      ３．上記を実施しても解消されない場合は、原因を調査させていただきますので、 \
      　　エラー発生時のキャプチャ画像をお送りいただけますでしょうか？ ',
            '先日、新プラグイン「手書き２プラグイン」をリリース致しました。  \
      こちらのプラグインでは、IE以外のブラウザでご利用可能ですので、 \
      お忙しいところお手数をおかけしますが、お試しいただけますでしょうか？',
            '１．他のプラグインやjavascriptによるカスタマイズ適用などは実施していますでしょうか？ \
      ２．問題発生時にコンソール上でエラーが発生していないか？'
        ],
        レコード一括更新: [
            '１．テーブル内に入っていませんか？現「レコード一括更新プラグイン」においては、テーブル内のフィールドを更新することはできませんので、ご確認のほどお願いいたします。',
            '運用途中で必須フィールドの設定を行うと、一括更新の対象でないフィールドでもレコードの更新をするからにはその値が指定されないと更新できないといった事象が生じます。もし必須フィールドが未入力のレコードがある場合はあらかじめ入力を行ってください。'
        ],
    }
};
//# sourceMappingURL=index.js.map