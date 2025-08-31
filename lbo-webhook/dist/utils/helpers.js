"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createLambdaResponse = createLambdaResponse;
exports.createSuccessResponse = createSuccessResponse;
exports.createErrorResponse = createErrorResponse;
exports.formatDateTime = formatDateTime;
exports.getPastDateTime = getPastDateTime;
const dayjs_1 = __importDefault(require("dayjs"));
function createLambdaResponse(statusCode, body) {
    return {
        statusCode,
        headers: {
            'X-Line-Status': 'OK',
            'Content-Type': 'application/json',
        },
        body: typeof body === 'string' ? body : JSON.stringify(body),
    };
}
function createSuccessResponse(body = { result: 'completed' }) {
    return createLambdaResponse(200, body);
}
function createErrorResponse(message, statusCode = 400) {
    return createLambdaResponse(statusCode, { error: message });
}
function formatDateTime(date, format = 'YYYY-MM-DDTHH:mm:ss') {
    return (0, dayjs_1.default)(date).format(format);
}
function getPastDateTime(amount, unit, format = 'YYYY-MM-DDTHH:mm:ss') {
    return (0, dayjs_1.default)()
        .subtract(amount, unit)
        .format(format);
}
//# sourceMappingURL=helpers.js.map