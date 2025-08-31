"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createLambdaResponse = createLambdaResponse;
exports.createSuccessResponse = createSuccessResponse;
exports.createErrorResponse = createErrorResponse;
exports.validateInput = validateInput;
function createLambdaResponse(statusCode, body) {
    return {
        statusCode,
        headers: {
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
function validateInput(data) {
    const errors = [];
    if (!data.lineId || !Array.isArray(data.lineId) || data.lineId.length === 0) {
        errors.push('lineId is required and must be a non-empty array');
    }
    if (!data.message || typeof data.message !== 'object') {
        errors.push('message is required and must be an object');
    }
    return {
        isValid: errors.length === 0,
        errors,
    };
}
//# sourceMappingURL=helpers.js.map