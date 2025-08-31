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
exports.executeMessageSend = executeMessageSend;
exports.sendMessagesToUsers = sendMessagesToUsers;
exports.sendMessageToUser = sendMessageToUser;
const line = __importStar(require("@line/bot-sdk"));
const environment_1 = require("../config/environment");
const helpers_1 = require("../utils/helpers");
const client = new line.Client({
    channelAccessToken: environment_1.config.line.accessToken,
});
async function sendMessagesToUsers(userIds, message, index = 0) {
    try {
        if (index >= userIds.length) {
            console.log('All messages sent successfully');
            return (0, helpers_1.createSuccessResponse)({
                result: 'completed',
                totalSent: userIds.length,
            });
        }
        const currentUserId = userIds[index];
        console.log(`Sending message to user ${index + 1}/${userIds.length}:`, currentUserId);
        await client.pushMessage(currentUserId, message);
        await new Promise((resolve) => setTimeout(resolve, 100));
        return await sendMessagesToUsers(userIds, message, index + 1);
    }
    catch (error) {
        console.error(`Error sending message to user ${index}:`, error);
        throw error;
    }
}
async function sendMessageToUser(userId, message) {
    try {
        console.log('Sending message to user:', userId);
        const response = await client.pushMessage(userId, message);
        console.log('Message sent successfully:', response);
        return (0, helpers_1.createSuccessResponse)({
            result: 'completed',
            userId: userId,
        });
    }
    catch (error) {
        console.error('Message send error:', error);
        throw error;
    }
}
async function executeMessageSend(userIds, message) {
    try {
        console.log('Starting message send process:', {
            userCount: userIds.length,
            messageType: message.type,
        });
        if (userIds.length === 1) {
            return await sendMessageToUser(userIds[0], message);
        }
        else {
            return await sendMessagesToUsers(userIds, message);
        }
    }
    catch (error) {
        console.error('Execute message send error:', error);
        throw error;
    }
}
//# sourceMappingURL=lineHandler.js.map