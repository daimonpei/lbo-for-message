import { APIGatewayProxyResult } from 'aws-lambda';
export declare function createLambdaResponse(statusCode: number, body: any): APIGatewayProxyResult;
export declare function createSuccessResponse(body?: any): APIGatewayProxyResult;
export declare function createErrorResponse(message: string, statusCode?: number): APIGatewayProxyResult;
export declare function formatDateTime(date: Date, format?: string): string;
export declare function getPastDateTime(amount: number, unit: string, format?: string): string;
//# sourceMappingURL=helpers.d.ts.map