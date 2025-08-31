"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
exports.validateEnvironment = validateEnvironment;
const requiredEnvVars = ['LINE_ACCESS_TOKEN', 'LINE_CHANNEL_SECRET'];
function validateEnvironment() {
    const missing = requiredEnvVars.filter((envVar) => !process.env[envVar]);
    if (missing.length > 0) {
        throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }
}
exports.config = {
    line: {
        accessToken: process.env['LINE_ACCESS_TOKEN'],
        channelSecret: process.env['LINE_CHANNEL_SECRET'],
    },
    aws: {
        region: process.env['AWS_REGION'] || 'ap-northeast-1',
    },
};
//# sourceMappingURL=environment.js.map