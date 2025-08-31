"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.processMessage = processMessage;
exports.getMessageType = getMessageType;
exports.handleTextMessage = handleTextMessage;
exports.handleAudioMessage = handleAudioMessage;
exports.handlePostback = handlePostback;
exports.createUserNotRegisteredMessage = createUserNotRegisteredMessage;
exports.generateUserRegistrationUrl = generateUserRegistrationUrl;
const aws_sdk_1 = __importDefault(require("aws-sdk"));
const kintoneHandler_1 = require("./kintoneHandler");
const constants_1 = require("../constants");
const lineHandler_1 = require("./lineHandler");
const environment_1 = require("../config/environment");
const conversationManager_1 = require("../utils/conversationManager");
const comprehend = new aws_sdk_1.default.Comprehend();
function getMessageType(event) {
    if (event.message) {
        if (event.message.type === 'text')
            return 'text';
        if (event.message.type === 'audio')
            return 'audio';
        if (event.message.type === 'image')
            return 'image';
    }
    if (event.postback)
        return 'postback';
    return 'unknown';
}
function generateUserRegistrationUrl(userId) {
    if (!environment_1.config.userRegistration.enabled) {
        return null;
    }
    return `${environment_1.config.userRegistration.baseUrl}?key=${environment_1.config.userRegistration.key}&${environment_1.config.userRegistration.field}=${userId}`;
}
function createUserNotRegisteredMessage(userId) {
    const registrationUrl = generateUserRegistrationUrl(userId);
    if (!registrationUrl) {
        return {
            type: 'text',
            text: '利用者情報が登録されていません。管理者にお問い合わせください。',
        };
    }
    return {
        type: 'template',
        altText: '利用者情報が登録されていません。登録をお願いします',
        template: {
            type: 'buttons',
            text: '利用者情報が登録されていません。登録をお願いします',
            actions: [
                {
                    type: 'uri',
                    label: '登録する',
                    uri: registrationUrl,
                    altUri: {
                        desktop: registrationUrl,
                    },
                },
            ],
        },
    };
}
async function handleTextMessage(event, userId) {
    console.log('=== HANDLE TEXT MESSAGE START ===');
    const text = event.message?.text || '';
    console.log('Processing text message:', text);
    console.log('=== FORCE UPDATE: REMOVED DUPLICATE TRIGGER CHECK ===');
    (0, conversationManager_1.cleanupOldConversations)();
    let conversationState = (0, conversationManager_1.getConversationState)(userId);
    if (!conversationState) {
        console.log('No conversation state, checking triggers for text:', text);
        console.log('Available message sets:', Object.keys(constants_1.messageSets));
        const triggeredSet = (0, conversationManager_1.checkMessageSetTrigger)(text, constants_1.messageSets);
        console.log('Triggered set result:', triggeredSet);
        if (triggeredSet) {
            console.log(`Triggered message set: ${triggeredSet}`);
            conversationState = (0, conversationManager_1.initializeConversation)(userId, triggeredSet);
            const messageData = {
                LINEID: userId,
                メッセージ: text,
                メッセージタイプ: 'text',
                特殊キー: 'trigger',
                トークン: event.replyToken || '',
                カテゴリ: triggeredSet,
            };
            await (0, kintoneHandler_1.saveMessage)(messageData);
            const messageSet = constants_1.messageSets[triggeredSet];
            if (!messageSet) {
                console.error(`Message set not found: ${triggeredSet}`);
                return null;
            }
            const firstStep = (0, conversationManager_1.getCurrentFlowStep)(messageSet, 1);
            if (firstStep && firstStep.message) {
                (0, conversationManager_1.updateConversationState)(userId, {
                    currentStep: firstStep.nextStep || 2,
                    collectedData: {}
                });
                return await (0, lineHandler_1.sendLineMessage)(event.replyToken, {
                    type: 'text',
                    text: firstStep.message
                });
            }
        }
    }
    else {
        console.log('Conversation state exists, skipping trigger check for text:', text);
        console.log('Current conversation state:', {
            currentSet: conversationState.currentSet,
            currentStep: conversationState.currentStep,
            collectedData: conversationState.collectedData
        });
        const messageSet = constants_1.messageSets[conversationState.currentSet];
        if (!messageSet) {
            console.error(`Message set not found: ${conversationState.currentSet}`);
            (0, conversationManager_1.clearConversationState)(userId);
            return null;
        }
        const currentStep = (0, conversationManager_1.getCurrentFlowStep)(messageSet, conversationState.currentStep);
        console.log('Current step from flow:', currentStep);
        if (currentStep && currentStep.type === 'content_collection') {
            const fieldName = currentStep.field;
            conversationState.collectedData[fieldName] = text;
            (0, conversationManager_1.updateConversationState)(userId, {
                currentStep: currentStep.nextStep || conversationState.currentStep,
                collectedData: conversationState.collectedData
            });
            const messageData = {
                LINEID: userId,
                メッセージ: text,
                メッセージタイプ: 'text',
                特殊キー: 'content',
                トークン: event.replyToken || '',
                カテゴリ: conversationState.currentSet || '',
                問い合わせ内容: text,
            };
            await (0, kintoneHandler_1.saveMessage)(messageData);
            if (currentStep.successMessage) {
                (0, conversationManager_1.clearConversationState)(userId);
                return await (0, lineHandler_1.sendLineMessage)(event.replyToken, {
                    type: 'text',
                    text: currentStep.successMessage
                });
            }
        }
    }
    if (!conversationState) {
        const messageData = {
            LINEID: userId,
            メッセージ: text,
            メッセージタイプ: 'text',
            特殊キー: 'message',
            トークン: event.replyToken || '',
            カテゴリ: '',
        };
        await (0, kintoneHandler_1.saveMessage)(messageData);
        return await (0, lineHandler_1.sendLineMessage)(event.replyToken, {
            type: 'text',
            text: 'メッセージを受信しました!!',
        });
    }
    const messageData = {
        LINEID: userId,
        メッセージ: text,
        メッセージタイプ: 'text',
        特殊キー: 'message',
        トークン: event.replyToken || '',
        カテゴリ: conversationState.currentSet || '',
    };
    await (0, kintoneHandler_1.saveMessage)(messageData);
    return await (0, lineHandler_1.sendLineMessage)(event.replyToken, {
        type: 'text',
        text: 'メッセージを受信しました!!',
    });
}
async function handleAudioMessage(event, userId) {
    console.log('Processing audio message');
    try {
        const transcribedText = await transcribeAudio(event.message?.id || '');
        const sentiment = await analyzeSentiment(transcribedText);
        const messageData = {
            LINEID: userId,
            メッセージ: transcribedText,
            メッセージタイプ: 'audio',
            感情分析: sentiment,
            特殊キー: 'audio',
            トークン: event.replyToken || '',
            カテゴリ: '',
        };
        await (0, kintoneHandler_1.saveMessage)(messageData);
        return await (0, lineHandler_1.sendLineMessage)(event.replyToken, {
            type: 'text',
            text: `音声メッセージを認識しました：「${transcribedText}」\n感情分析結果：${sentiment}`,
        });
    }
    catch (error) {
        console.error('Audio processing error:', error);
        return await (0, lineHandler_1.sendLineMessage)(event.replyToken, {
            type: 'text',
            text: '音声メッセージの処理中にエラーが発生しました。',
        });
    }
}
async function transcribeAudio(messageId) {
    console.log('Transcribing audio message:', messageId);
    return '音声認識サンプルテキスト';
}
async function analyzeSentiment(text) {
    try {
        const params = {
            LanguageCode: 'ja',
            Text: text,
        };
        const result = await comprehend.detectSentiment(params).promise();
        return result.Sentiment || 'NEUTRAL';
    }
    catch (error) {
        console.error('Sentiment analysis error:', error);
        return 'NEUTRAL';
    }
}
async function handlePostback(event, userId) {
    const data = event.postback?.data || '';
    console.log('Processing postback:', data);
    const messageData = {
        LINEID: userId,
        メッセージ: JSON.stringify(event.postback),
        メッセージタイプ: 'postback',
        特殊キー: 'postback',
        トークン: event.replyToken || '',
        カテゴリ: data.includes('cartcancel') ? 'キャンセル' : '',
    };
    await (0, kintoneHandler_1.saveMessage)(messageData);
    if (data.includes('cartcancel')) {
        return await (0, lineHandler_1.sendLineMessage)(event.replyToken, {
            type: 'text',
            text: 'キャンセルしました',
        });
    }
    else if (data.includes('menuSee')) {
        return await (0, lineHandler_1.sendLineMessage)(event.replyToken, {
            type: 'text',
            text: 'メニューを表示します。',
        });
    }
    return await (0, lineHandler_1.sendLineMessage)(event.replyToken, {
        type: 'text',
        text: 'ポストバックを受信しました。',
    });
}
async function processMessage(event) {
    const userId = event.source.userId;
    const messageType = getMessageType(event);
    console.log('=== PROCESS MESSAGE START ===');
    console.log('Processing message:', { userId, messageType });
    console.log('Event type:', event.type);
    console.log('Message text:', event.message?.text);
    try {
        console.log('=== TRIGGER CHECK START ===');
        if (messageType === 'text') {
            const text = event.message?.text || '';
            const conversationState = (0, conversationManager_1.getConversationState)(userId);
            if (!conversationState) {
                console.log('No conversation state, checking triggers for text:', text);
                console.log('Available message sets:', Object.keys(constants_1.messageSets));
                const triggeredSet = (0, conversationManager_1.checkMessageSetTrigger)(text, constants_1.messageSets);
                console.log('Triggered set result:', triggeredSet);
                if (triggeredSet) {
                    console.log(`Triggered message set: ${triggeredSet}`);
                    (0, conversationManager_1.initializeConversation)(userId, triggeredSet);
                    const messageData = {
                        LINEID: userId,
                        メッセージ: text,
                        メッセージタイプ: 'text',
                        特殊キー: 'trigger',
                        トークン: event.replyToken || '',
                        カテゴリ: triggeredSet,
                    };
                    await (0, kintoneHandler_1.saveMessage)(messageData);
                    const messageSet = constants_1.messageSets[triggeredSet];
                    if (!messageSet) {
                        console.error(`Message set not found: ${triggeredSet}`);
                        return null;
                    }
                    const firstStep = (0, conversationManager_1.getCurrentFlowStep)(messageSet, 1);
                    if (firstStep && firstStep.message) {
                        (0, conversationManager_1.updateConversationState)(userId, {
                            currentStep: firstStep.nextStep || 2,
                            collectedData: {}
                        });
                        return await (0, lineHandler_1.sendLineMessage)(event.replyToken, {
                            type: 'text',
                            text: firstStep.message
                        });
                    }
                }
            }
            else {
                console.log('Conversation state exists, skipping trigger check for text:', text);
            }
        }
        else {
            console.log('Message type is not text, skipping trigger check');
        }
        console.log('=== USER REGISTRATION CHECK START ===');
        let userInfo = null;
        let isUserRegistered = false;
        try {
            userInfo = await (0, kintoneHandler_1.getUserInfo)(userId);
            console.log('User info retrieved:', userInfo);
            isUserRegistered = userInfo && userInfo.length > 0 &&
                userInfo.some(record => record[environment_1.config.kintone.fields.lineId]?.value === userId);
            console.log('User registration check result:', {
                totalRecords: userInfo?.length || 0,
                matchingRecords: userInfo?.filter(record => record[environment_1.config.kintone.fields.lineId]?.value === userId).length || 0,
                isUserRegistered: isUserRegistered
            });
        }
        catch (error) {
            console.error('Error checking user registration:', error);
            isUserRegistered = false;
        }
        if (!isUserRegistered) {
            console.log('User not registered, sending registration prompt');
            const registrationMessage = createUserNotRegisteredMessage(userId);
            return await (0, lineHandler_1.sendLineMessage)(event.replyToken, registrationMessage);
        }
        console.log('User is registered, proceeding with message processing');
        switch (messageType) {
            case 'text':
                return await handleTextMessage(event, userId);
            case 'audio':
                return await handleAudioMessage(event, userId);
            case 'postback':
                return await handlePostback(event, userId);
            default:
                console.log('Unsupported message type:', messageType);
                return await (0, lineHandler_1.sendLineMessage)(event.replyToken, {
                    type: 'text',
                    text: 'このメッセージタイプは現在サポートされていません。',
                });
        }
    }
    catch (error) {
        console.error('Message processing error:', error);
        throw error;
    }
}
//# sourceMappingURL=messageHandler.js.map