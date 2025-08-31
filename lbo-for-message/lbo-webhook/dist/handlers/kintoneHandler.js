"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMessageHistory = getMessageHistory;
exports.getUserInfo = getUserInfo;
exports.saveMessage = saveMessage;
exports.saveIncomingMessage = saveIncomingMessage;
exports.saveUserInfo = saveUserInfo;
exports.getMultipleRecords = getMultipleRecords;
const rest_api_client_1 = require("@kintone/rest-api-client");
const environment_1 = require("../config/environment");
const messageClient = new rest_api_client_1.KintoneRestAPIClient({
    baseUrl: `https://${environment_1.config.kintone.subDomain}`,
    auth: {
        apiToken: environment_1.config.kintone.apiTokens.message,
    },
});
const userInfoClient = new rest_api_client_1.KintoneRestAPIClient({
    baseUrl: `https://${environment_1.config.kintone.subDomain}`,
    auth: {
        apiToken: environment_1.config.kintone.apiTokens.idInfo,
    },
});
async function getMessageHistory(lineId, limit = 10) {
    try {
        console.log('Getting message history for:', lineId);
        const params = {
            app: environment_1.config.kintone.apps.message,
            query: `${environment_1.config.kintone.fields.lineId} = "${lineId}" and ${environment_1.config.kintone.fields.specialKey} != "" order by ${environment_1.config.kintone.fields.createdTime} desc limit ${limit}`,
            fields: [
                '$id',
                environment_1.config.kintone.fields.lineId,
                environment_1.config.kintone.fields.message,
                environment_1.config.kintone.fields.messageType,
                environment_1.config.kintone.fields.createdTime,
                environment_1.config.kintone.fields.specialKey,
            ],
        };
        const result = await messageClient.record.getAllRecords(params);
        console.log(`Retrieved ${result.length} message history records`);
        return result;
    }
    catch (error) {
        console.error('Error getting message history:', error);
        throw error;
    }
}
async function getUserInfo(lineId, limit = 10) {
    try {
        console.log('Getting user info for:', lineId);
        console.log('App ID:', environment_1.config.kintone.apps.idInfo);
        console.log('Field code:', environment_1.config.kintone.fields.lineId);
        const query = `${environment_1.config.kintone.fields.lineId} = "${lineId}" limit ${limit}`;
        console.log('Kintone query:', query);
        const params = {
            app: environment_1.config.kintone.apps.idInfo,
            query: query,
            fields: [
                '$id',
                environment_1.config.kintone.fields.lineId,
                environment_1.config.kintone.fields.userName,
                environment_1.config.kintone.fields.createdTime,
            ],
        };
        const result = await userInfoClient.record.getAllRecords(params);
        console.log(`Retrieved ${result.length} user info records`);
        result.forEach((record, index) => {
            const recordLineId = record[environment_1.config.kintone.fields.lineId]?.value;
            console.log(`Record ${index + 1}: LINEID = "${recordLineId}" (searching for "${lineId}")`);
            console.log(`Match: ${recordLineId === lineId}`);
        });
        return result;
    }
    catch (error) {
        console.error('Error getting user info:', error);
        console.log('Returning empty array due to error - treating as unregistered user');
        return [];
    }
}
async function saveMessage(messageData) {
    try {
        console.log('Saving message to Kintone:', messageData);
        const record = {
            [environment_1.config.kintone.fields.lineId]: { value: messageData.LINEID },
            [environment_1.config.kintone.fields.message]: { value: messageData.メッセージ },
            [environment_1.config.kintone.fields.messageType]: { value: messageData.メッセージタイプ },
        };
        if (messageData.感情分析) {
            record[environment_1.config.kintone.fields.sentiment] = { value: messageData.感情分析 };
        }
        if (messageData.特殊キー) {
            record[environment_1.config.kintone.fields.specialKey] = { value: messageData.特殊キー };
        }
        if (messageData.トークン) {
            record[environment_1.config.kintone.fields.replyToken] = { value: messageData.トークン };
        }
        if (messageData.カテゴリ) {
            record[environment_1.config.kintone.fields.category] = { value: messageData.カテゴリ };
        }
        const result = await messageClient.record.addRecord({
            app: environment_1.config.kintone.apps.message,
            record: record,
        });
        console.log('Message saved successfully:', result);
        return result;
    }
    catch (error) {
        console.error('Error saving message:', error);
        throw error;
    }
}
async function saveIncomingMessage(event, userId) {
    try {
        console.log('Saving incoming message to Kintone:', { event, userId });
        let messageText = '';
        let messageType = 'unknown';
        if (event.message) {
            if (event.message.type === 'text') {
                messageText = event.message.text || '';
                messageType = 'text';
            }
            else if (event.message.type === 'audio') {
                messageText = '[音声メッセージ]';
                messageType = 'audio';
            }
            else if (event.message.type === 'image') {
                messageText = '[画像メッセージ]';
                messageType = 'image';
            }
            else {
                messageText = `[${event.message.type}メッセージ]`;
                messageType = event.message.type;
            }
        }
        else if (event.postback) {
            messageText = event.postback.data || '';
            messageType = 'postback';
        }
        const messageData = {
            LINEID: userId,
            メッセージ: messageText,
            メッセージタイプ: messageType,
            特殊キー: 'incoming'
        };
        const record = {
            [environment_1.config.kintone.fields.lineId]: { value: messageData.LINEID },
            [environment_1.config.kintone.fields.message]: { value: messageData.メッセージ },
            [environment_1.config.kintone.fields.messageType]: { value: messageData.メッセージタイプ },
            [environment_1.config.kintone.fields.specialKey]: { value: messageData.特殊キー },
        };
        const result = await messageClient.record.addRecord({
            app: environment_1.config.kintone.apps.message,
            record: record,
        });
        console.log('Incoming message saved successfully:', result);
        return result;
    }
    catch (error) {
        console.error('Error saving incoming message:', error);
        throw error;
    }
}
async function saveUserInfo(userData) {
    try {
        console.log('Saving user info to Kintone:', userData);
        const record = {
            [environment_1.config.kintone.fields.lineId]: { value: userData.LINEID },
            [environment_1.config.kintone.fields.userName]: { value: userData.ユーザー名 || '' },
        };
        const result = await userInfoClient.record.addRecord({
            app: environment_1.config.kintone.apps.idInfo,
            record: record,
        });
        console.log('User info saved successfully:', result);
        return result;
    }
    catch (error) {
        console.error('Error saving user info:', error);
        throw error;
    }
}
async function getMultipleRecords(lineId) {
    try {
        console.log('Getting multiple records for:', lineId);
        const [messageHistory, userInfo] = await Promise.all([
            getMessageHistory(lineId),
            getUserInfo(lineId),
        ]);
        return {
            messageHistory,
            userInfo,
        };
    }
    catch (error) {
        console.error('Error getting multiple records:', error);
        throw error;
    }
}
//# sourceMappingURL=kintoneHandler.js.map