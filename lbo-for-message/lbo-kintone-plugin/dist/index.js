"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const environment_1 = require("./config/environment");
const helpers_1 = require("./utils/helpers");
const lineHandler_1 = require("./handlers/lineHandler");
const shared_1 = require("./utils/shared");
const handler = async (event) => {
    try {
        (0, environment_1.validateEnvironment)();
        shared_1.logger.info('Received event:', event);
        let body;
        try {
            body = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
        }
        catch (error) {
            shared_1.logger.error('Failed to parse request body:', error);
            return (0, helpers_1.createErrorResponse)('Invalid request body', 400);
        }
        const validation = (0, helpers_1.validateInput)(body);
        if (!validation.isValid) {
            shared_1.logger.error('Input validation failed:', validation.errors);
            return (0, helpers_1.createErrorResponse)(`Validation failed: ${validation.errors.join(', ')}`, 400);
        }
        const { lineId, message } = body;
        shared_1.logger.info('Processing message send request:', {
            userCount: lineId.length,
            messageType: message.type,
        });
        const result = await (0, lineHandler_1.executeMessageSend)(lineId, message);
        return result;
    }
    catch (error) {
        shared_1.logger.error('Handler error:', error);
        return (0, helpers_1.createErrorResponse)('Internal server error', 500);
    }
};
exports.handler = handler;
//# sourceMappingURL=index.js.map