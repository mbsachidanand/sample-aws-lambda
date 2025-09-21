/**
 * Type definitions for the Lambda function
 */

// API Gateway event types
export interface APIGatewayEvent {
  httpMethod: string;
  path: string;
  pathParameters: Record<string, string> | null;
  queryStringParameters: Record<string, string> | null;
  headers: Record<string, string>;
  body: string | null;
  isBase64Encoded: boolean;
  requestContext: {
    requestId: string;
    stage: string;
    httpMethod: string;
    path: string;
    accountId: string;
    apiId: string;
  };
}

// Lambda context type
export interface LambdaContext {
  functionName: string;
  functionVersion: string;
  invokedFunctionArn: string;
  memoryLimitInMB: string;
  awsRequestId: string;
  logGroupName: string;
  logStreamName: string;
  getRemainingTimeInMillis(): number;
}

// Response types
export interface APIResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
  isBase64Encoded?: boolean;
}

// Request body types
export interface CreateUserRequest {
  name: string;
  email: string;
  age?: number;
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  age?: number;
}

// User entity type
export interface User {
  id: string;
  name: string;
  email: string;
  age: number | undefined;
  createdAt: string;
  updatedAt: string;
}

// Error types
export interface AppError {
  message: string;
  code: string;
  statusCode: number;
  details: Record<string, unknown> | undefined;
}

// Service response types
export interface ServiceResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: AppError;
}

// Configuration type
export interface AppConfig {
  nodeEnv: string;
  logLevel: string;
  apiTimeout: number;
  maxRetries: number;
  region: string;
}
