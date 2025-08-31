import { LambdaResponse } from '../types';
export declare const createResponse: (statusCode: number, body: any, headers?: Record<string, string>) => LambdaResponse;
export declare const createSuccessResponse: (data: any) => LambdaResponse;
export declare const createErrorResponse: (statusCode: number, message: string, error?: any) => LambdaResponse;
export declare const createValidationErrorResponse: (message: string) => LambdaResponse;
export declare const createServerErrorResponse: (error?: any) => LambdaResponse;
export declare const getEnvironmentVariable: (key: string) => string;
export declare const getOptionalEnvironmentVariable: (key: string) => string | undefined;
export declare const logger: {
    info: (message: string, data?: any) => void;
    error: (message: string, error?: any) => void;
    warn: (message: string, data?: any) => void;
    debug: (message: string, data?: any) => void;
};
//# sourceMappingURL=shared.d.ts.map