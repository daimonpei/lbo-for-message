import { APIGatewayProxyResult } from 'aws-lambda';
export declare function createLambdaResponse(statusCode: number, body: any): APIGatewayProxyResult;
export declare function createSuccessResponse(body?: any): APIGatewayProxyResult;
export declare function createErrorResponse(message: string, statusCode?: number): APIGatewayProxyResult;
interface ValidationResult {
    isValid: boolean;
    errors: string[];
}
export declare function validateInput(data: any): ValidationResult;
export {};
//# sourceMappingURL=helpers.d.ts.map