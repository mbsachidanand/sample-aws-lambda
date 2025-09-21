/**
 * Local testing utility for the Lambda function
 * This script helps test the Lambda function locally without deploying
 */

const { handler } = require('../dist/handler');

// Mock Lambda context
const mockContext = {
  functionName: 'test-function',
  functionVersion: '1',
  invokedFunctionArn: 'arn:aws:lambda:us-east-1:123456789012:function:test-function',
  memoryLimitInMB: '256',
  awsRequestId: 'test-request-id-' + Date.now(),
  logGroupName: '/aws/lambda/test-function',
  logStreamName: '2023/01/01/[$LATEST]test-stream',
  getRemainingTimeInMillis: () => 30000,
};

// Test cases
const testCases = [
  {
    name: 'OPTIONS Request (CORS)',
    event: {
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
    },
    expectedStatus: 200,
  },
  {
    name: 'Create User (POST)',
    event: {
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
    },
    expectedStatus: 201,
  },
  {
    name: 'Get User (GET)',
    event: {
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
    },
    expectedStatus: 200,
  },
  {
    name: 'Update User (PUT)',
    event: {
      httpMethod: 'PUT',
      path: '/users/test-user-id',
      pathParameters: {
        id: 'test-user-id',
      },
      queryStringParameters: null,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'Jane Doe',
        age: 31,
      }),
      isBase64Encoded: false,
      requestContext: {
        requestId: 'test-request-id',
        stage: 'test',
        httpMethod: 'PUT',
        path: '/users/test-user-id',
        accountId: '123456789012',
        apiId: 'test-api',
      },
    },
    expectedStatus: 200,
  },
  {
    name: 'Delete User (DELETE)',
    event: {
      httpMethod: 'DELETE',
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
        httpMethod: 'DELETE',
        path: '/users/test-user-id',
        accountId: '123456789012',
        apiId: 'test-api',
      },
    },
    expectedStatus: 200,
  },
  {
    name: 'Invalid JSON (Error Case)',
    event: {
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
    },
    expectedStatus: 400,
  },
  {
    name: 'Missing Required Fields (Error Case)',
    event: {
      httpMethod: 'POST',
      path: '/users',
      pathParameters: null,
      queryStringParameters: null,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        age: 30,
        // Missing name and email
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
    },
    expectedStatus: 400,
  },
];

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m',
};

// Test runner
async function runTests() {
  console.log(`${colors.bold}${colors.blue}🧪 Running Local Lambda Tests${colors.reset}\n`);

  let passed = 0;
  let failed = 0;

  for (const testCase of testCases) {
    try {
      console.log(`${colors.yellow}Testing: ${testCase.name}${colors.reset}`);
      
      const result = await handler(testCase.event, mockContext);
      
      if (result.statusCode === testCase.expectedStatus) {
        console.log(`${colors.green}✅ PASSED${colors.reset} - Status: ${result.statusCode}`);
        passed++;
      } else {
        console.log(`${colors.red}❌ FAILED${colors.reset} - Expected: ${testCase.expectedStatus}, Got: ${result.statusCode}`);
        console.log(`Response: ${JSON.stringify(result, null, 2)}`);
        failed++;
      }
    } catch (error) {
      console.log(`${colors.red}❌ ERROR${colors.reset} - ${error.message}`);
      console.log(`Stack: ${error.stack}`);
      failed++;
    }
    
    console.log(''); // Empty line for readability
  }

  // Summary
  console.log(`${colors.bold}📊 Test Summary:${colors.reset}`);
  console.log(`${colors.green}✅ Passed: ${passed}${colors.reset}`);
  console.log(`${colors.red}❌ Failed: ${failed}${colors.reset}`);
  console.log(`Total: ${passed + failed}`);

  if (failed > 0) {
    process.exit(1);
  } else {
    console.log(`${colors.green}🎉 All tests passed!${colors.reset}`);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests().catch(console.error);
}

module.exports = { runTests, testCases, mockContext };
