"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = exports.getOptionalEnvironmentVariable = exports.getEnvironmentVariable = exports.createServerErrorResponse = exports.createValidationErrorResponse = exports.createErrorResponse = exports.createSuccessResponse = exports.createResponse = void 0;
const createResponse = (statusCode, body, headers = {}) => {
    const defaultHeaders = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    };
    return {
        statusCode,
        headers: { ...defaultHeaders, ...headers },
        body: JSON.stringify(body),
    };
};
exports.createResponse = createResponse;
const createSuccessResponse = (data) => {
    return (0, exports.createResponse)(200, { success: true, data });
};
exports.createSuccessResponse = createSuccessResponse;
const createErrorResponse = (statusCode, message, error) => {
    return (0, exports.createResponse)(statusCode, {
        success: false,
        message,
        error: error?.message || error,
    });
};
exports.createErrorResponse = createErrorResponse;
const createValidationErrorResponse = (message) => {
    return (0, exports.createErrorResponse)(400, message);
};
exports.createValidationErrorResponse = createValidationErrorResponse;
const createServerErrorResponse = (error) => {
    return (0, exports.createErrorResponse)(500, 'Internal server error', error);
};
exports.createServerErrorResponse = createServerErrorResponse;
const getEnvironmentVariable = (key) => {
    const value = process.env[key];
    if (!value) {
        throw new Error(`Environment variable ${key} is not set`);
    }
    return value;
};
exports.getEnvironmentVariable = getEnvironmentVariable;
const getOptionalEnvironmentVariable = (key) => {
    return process.env[key];
};
exports.getOptionalEnvironmentVariable = getOptionalEnvironmentVariable;
exports.logger = {
    info: (message, data) => {
        console.log(`[INFO] ${message}`, data ? JSON.stringify(data) : '');
    },
    error: (message, error) => {
        console.error(`[ERROR] ${message}`, error ? JSON.stringify(error) : '');
    },
    warn: (message, data) => {
        console.warn(`[WARN] ${message}`, data ? JSON.stringify(data) : '');
    },
    debug: (message, data) => {
        if (process.env['NODE_ENV'] === 'development') {
            console.log(`[DEBUG] ${message}`, data ? JSON.stringify(data) : '');
        }
    },
};
//# sourceMappingURL=shared.js.map