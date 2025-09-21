/**
 * Basic tests for the Lambda handler
 */

import { handler } from './handler';
import { APIGatewayEvent, LambdaContext } from './types';

// Mock configuration
jest.mock('./config', () => ({
  getConfig: () => ({
    nodeEnv: 'test',
    logLevel: 'debug',
    apiTimeout: 30000,
    maxRetries: 3,
    region: 'us-east-1',
  }),
}));

describe('Lambda Handler', () => {
  const mockContext: LambdaContext = {
    functionName: 'test-function',
    functionVersion: '1',
    invokedFunctionArn: 'arn:aws:lambda:us-east-1:123456789012:function:test-function',
    memoryLimitInMB: '256',
    awsRequestId: 'test-request-id',
    logGroupName: '/aws/lambda/test-function',
    logStreamName: '2023/01/01/[$LATEST]test-stream',
    getRemainingTimeInMillis: () => 30000,
  };

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  describe('OPTIONS requests', () => {
    it('should handle CORS preflight requests', async () => {
      const event: APIGatewayEvent = {
        httpMethod: 'OPTIONS',
        path: '/users',
        pathParameters: null,
        queryStringParameters: null,
        headers: {
          'Content-Type': 'application/json',
          'Origin': 'https://example.com',
        },
        body: null,
        isBase64Encoded: false,
        requestContext: {
          requestId: 'test-request-id',
          stage: 'test',
          httpMethod: 'OPTIONS',
          path: '/users',
          accountId: '123456789012',
          apiId: 'test-api',
        },
      };

      const result = await handler(event, mockContext);

      expect(result.statusCode).toBe(200);
      expect(result.headers).toHaveProperty('Access-Control-Allow-Origin', '*');
      expect(result.headers).toHaveProperty('Access-Control-Allow-Methods');
    });
  });

  describe('POST /users', () => {
    it('should create a user successfully', async () => {
      const event: APIGatewayEvent = {
        httpMethod: 'POST',
        path: '/users',
        pathParameters: null,
        queryStringParameters: null,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: 'John Doe',
          email: 'john.doe@example.com',
          age: 30,
        }),
        isBase64Encoded: false,
        requestContext: {
          requestId: 'test-request-id',
          stage: 'test',
          httpMethod: 'POST',
          path: '/users',
          accountId: '123456789012',
          apiId: 'test-api',
        },
      };

      const result = await handler(event, mockContext);

      expect(result.statusCode).toBe(201);
      expect(result.headers['Content-Type']).toBe('application/json');
      
      const body = JSON.parse(result.body);
      expect(body.success).toBe(true);
      expect(body.data).toHaveProperty('id');
      expect(body.data).toHaveProperty('name', 'John Doe');
      expect(body.data).toHaveProperty('email', 'john.doe@example.com');
    });

    it('should return validation error for invalid input', async () => {
      const event: APIGatewayEvent = {
        httpMethod: 'POST',
        path: '/users',
        pathParameters: null,
        queryStringParameters: null,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          // Missing required fields
          age: 30,
        }),
        isBase64Encoded: false,
        requestContext: {
          requestId: 'test-request-id',
          stage: 'test',
          httpMethod: 'POST',
          path: '/users',
          accountId: '123456789012',
          apiId: 'test-api',
        },
      };

      const result = await handler(event, mockContext);

      expect(result.statusCode).toBe(400);
      
      const body = JSON.parse(result.body);
      expect(body.success).toBe(false);
      expect(body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /users/{id}', () => {
    it('should get a user successfully', async () => {
      const event: APIGatewayEvent = {
        httpMethod: 'GET',
        path: '/users/test-user-id',
        pathParameters: {
          id: 'test-user-id',
        },
        queryStringParameters: null,
        headers: {
          'Content-Type': 'application/json',
        },
        body: null,
        isBase64Encoded: false,
        requestContext: {
          requestId: 'test-request-id',
          stage: 'test',
          httpMethod: 'GET',
          path: '/users/test-user-id',
          accountId: '123456789012',
          apiId: 'test-api',
        },
      };

      const result = await handler(event, mockContext);

      expect(result.statusCode).toBe(200);
      
      const body = JSON.parse(result.body);
      expect(body.success).toBe(true);
      expect(body.data).toHaveProperty('id', 'test-user-id');
    });

    it('should return 404 for non-existent user', async () => {
      const event: APIGatewayEvent = {
        httpMethod: 'GET',
        path: '/users/not-found',
        pathParameters: {
          id: 'not-found',
        },
        queryStringParameters: null,
        headers: {
          'Content-Type': 'application/json',
        },
        body: null,
        isBase64Encoded: false,
        requestContext: {
          requestId: 'test-request-id',
          stage: 'test',
          httpMethod: 'GET',
          path: '/users/not-found',
          accountId: '123456789012',
          apiId: 'test-api',
        },
      };

      const result = await handler(event, mockContext);

      expect(result.statusCode).toBe(404);
      
      const body = JSON.parse(result.body);
      expect(body.success).toBe(false);
      expect(body.error.code).toBe('NOT_FOUND');
    });
  });

  describe('Error handling', () => {
    it('should handle invalid JSON in request body', async () => {
      const event: APIGatewayEvent = {
        httpMethod: 'POST',
        path: '/users',
        pathParameters: null,
        queryStringParameters: null,
        headers: {
          'Content-Type': 'application/json',
        },
        body: 'invalid json',
        isBase64Encoded: false,
        requestContext: {
          requestId: 'test-request-id',
          stage: 'test',
          httpMethod: 'POST',
          path: '/users',
          accountId: '123456789012',
          apiId: 'test-api',
        },
      };

      const result = await handler(event, mockContext);

      expect(result.statusCode).toBe(400);
      
      const body = JSON.parse(result.body);
      expect(body.success).toBe(false);
      expect(body.error.message).toContain('Invalid JSON');
    });
  });
});
