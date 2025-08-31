"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendLineMessage = sendLineMessage;
exports.sendPushMessage = sendPushMessage;
exports.sendMessagesToUsers = sendMessagesToUsers;
const line = __importStar(require("@line/bot-sdk"));
const environment_1 = require("../config/environment");
const helpers_1 = require("../utils/helpers");
const client = new line.Client({
    channelAccessToken: environment_1.config.line.accessToken,
});
async function sendLineMessage(replyToken, message) {
    try {
        console.log('Sending LINE message:', { replyToken, message });
        const response = await client.replyMessage(replyToken, message);
        console.log('LINE message sent successfully:', response);
        return (0, helpers_1.createSuccessResponse)();
    }
    catch (error) {
        console.error('LINE message send error:', error);
        if (error && typeof error === 'object' && 'originalError' in error) {
            const originalError = error.originalError;
            if (originalError && originalError.response) {
                console.error('Response error details:', {
                    headers: originalError.response.headers,
                    config: originalError.response.config,
                    data: originalError.response.data,
                });
            }
        }
        throw error;
    }
}
async function sendPushMessage(userId, message) {
    try {
        console.log('Sending push message:', { userId, message });
        const response = await client.pushMessage(userId, message);
        console.log('Push message sent successfully:', response);
        return (0, helpers_1.createSuccessResponse)();
    }
    catch (error) {
        console.error('Push message send error:', error);
        throw error;
    }
}
async function sendMessagesToUsers(userIds, message, index = 0) {
    try {
        if (index >= userIds.length) {
            return (0, helpers_1.createSuccessResponse)();
        }
        console.log(`Sending message to user ${index + 1}/${userIds.length}:`, userIds[index]);
        await client.pushMessage(userIds[index], message);
        await new Promise((resolve) => setTimeout(resolve, 100));
        return await sendMessagesToUsers(userIds, message, index + 1);
    }
    catch (error) {
        console.error(`Error sending message to user ${index}:`, error);
        throw error;
    }
}
//# sourceMappingURL=lineHandler.js.map