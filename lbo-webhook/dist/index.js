"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const environment_1 = require("./config/environment");
const auth_1 = require("./utils/auth");
const lbo_shared_1 = require("lbo-shared");
const messageHandler_1 = require("./handlers/messageHandler");
const handler = async (event) => {
    try {
        (0, environment_1.validateEnvironment)();
        lbo_shared_1.logger.info('Received event:', event);
        const signature = event.headers?.['x-line-signature'];
        if (!signature) {
            lbo_shared_1.logger.warn('No signature found, skipping verification for testing');
        }
        else if (!(0, auth_1.verifyLineSignature)(event.body || '', signature)) {
            lbo_shared_1.logger.error('Signature verification failed');
            return (0, lbo_shared_1.createErrorResponse)(401, 'Signature verification failed');
        }
        const body = JSON.parse(event.body || '{}');
        if (!body.events || body.events.length === 0) {
            lbo_shared_1.logger.info('No events in request body');
            return (0, lbo_shared_1.createSuccessResponse)({ result: 'no events' });
        }
        const lineEvent = body.events[0];
        if ((0, auth_1.isConnectionCheck)(lineEvent.replyToken)) {
            lbo_shared_1.logger.info('Connection check received');
            return (0, lbo_shared_1.createSuccessResponse)({ result: 'connect check' });
        }
        lbo_shared_1.logger.info('=== INDEX.TS: ABOUT TO CALL PROCESS MESSAGE ===');
        lbo_shared_1.logger.info('Processing LINE event:', lineEvent);
        const result = await (0, messageHandler_1.processMessage)(lineEvent);
        lbo_shared_1.logger.info('=== INDEX.TS: PROCESS MESSAGE COMPLETED ===');
        if (result === null) {
            return (0, lbo_shared_1.createSuccessResponse)({ result: 'unfollow processed' });
        }
        return result;
    }
    catch (error) {
        lbo_shared_1.logger.error('Handler error:', error);
        return (0, lbo_shared_1.createErrorResponse)(500, 'Internal server error', error);
    }
};
exports.handler = handler;
//# sourceMappingURL=index.js.map