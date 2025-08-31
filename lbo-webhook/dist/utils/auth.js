"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyLineSignature = verifyLineSignature;
exports.isConnectionCheck = isConnectionCheck;
const crypto_1 = __importDefault(require("crypto"));
const environment_1 = require("../config/environment");
function verifyLineSignature(body, signature) {
    try {
        const hash = crypto_1.default
            .createHmac('sha256', environment_1.config.line.channelSecret)
            .update(body)
            .digest('base64');
        return hash === signature;
    }
    catch (error) {
        console.error('Signature verification error:', error);
        return false;
    }
}
function isConnectionCheck(replyToken) {
    return replyToken === '00000000000000000000000000000000';
}
//# sourceMappingURL=auth.js.map