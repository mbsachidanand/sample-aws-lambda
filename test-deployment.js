/**
 * Deployment Test Script
 * This script tests the Lambda function locally to simulate deployment testing
 */

const { handler } = require('./dist/handler');

// Mock Lambda context for deployment testing
const mockContext = {
  functionName: 'sample-aws-lambda-dev-api',
  functionVersion: '1',
  invokedFunctionArn: 'arn:aws:lambda:us-east-1:123456789012:function:sample-aws-lambda-dev-api',
  memoryLimitInMB: '256',
  awsRequestId: 'deployment-test-' + Date.now(),
  logGroupName: '/aws/lambda/sample-aws-lambda-dev-api',
  logStreamName: '2023/01/01/[$LATEST]deployment-test-stream',
  getRemainingTimeInMillis: () => 30000,
};

// Test scenarios that simulate real API Gateway requests
const testScenarios = [
  {
    name: 'API Gateway Health Check',
    event: {
      httpMethod: 'GET',
      path: '/health',
      pathParameters: null,
      queryStringParameters: null,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Amazon CloudFront',
      },
      body: null,
      isBase64Encoded: false,
      requestContext: {
        requestId: 'deployment-test-request-id',
        stage: 'dev',
        httpMethod: 'GET',
        path: '/health',
        accountId: '123456789012',
        apiId: 'test-api',
      },
    },
    expectedStatus: 404, // Should return 404 for unknown endpoint
  },
  {
    name: 'Create User via API Gateway',
    event: {
      httpMethod: 'POST',
      path: '/users',
      pathParameters: null,
      queryStringParameters: null,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (compatible; API-Test/1.0)',
      },
      body: JSON.stringify({
        name: 'Deployment Test User',
        email: 'deployment@example.com',
        age: 28,
      }),
      isBase64Encoded: false,
      requestContext: {
        requestId: 'deployment-test-request-id',
        stage: 'dev',
        httpMethod: 'POST',
        path: '/users',
        accountId: '123456789012',
        apiId: 'test-api',
      },
    },
    expectedStatus: 201,
  },
  {
    name: 'Get User via API Gateway',
    event: {
      httpMethod: 'GET',
      path: '/users/deployment-test-user',
      pathParameters: {
        id: 'deployment-test-user',
      },
      queryStringParameters: null,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (compatible; API-Test/1.0)',
      },
      body: null,
      isBase64Encoded: false,
      requestContext: {
        requestId: 'deployment-test-request-id',
        stage: 'dev',
        httpMethod: 'GET',
        path: '/users/deployment-test-user',
        accountId: '123456789012',
        apiId: 'test-api',
      },
    },
    expectedStatus: 200,
  },
  {
    name: 'CORS Preflight Request',
    event: {
      httpMethod: 'OPTIONS',
      path: '/users',
      pathParameters: null,
      queryStringParameters: null,
      headers: {
        'Content-Type': 'application/json',
        'Origin': 'https://example.com',
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'Content-Type',
      },
      body: null,
      isBase64Encoded: false,
      requestContext: {
        requestId: 'deployment-test-request-id',
        stage: 'dev',
        httpMethod: 'OPTIONS',
        path: '/users',
        accountId: '123456789012',
        apiId: 'test-api',
      },
    },
    expectedStatus: 200,
  },
  {
    name: 'Invalid JSON Handling',
    event: {
      httpMethod: 'POST',
      path: '/users',
      pathParameters: null,
      queryStringParameters: null,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (compatible; API-Test/1.0)',
      },
      body: 'invalid json data',
      isBase64Encoded: false,
      requestContext: {
        requestId: 'deployment-test-request-id',
        stage: 'dev',
        httpMethod: 'POST',
        path: '/users',
        accountId: '123456789012',
        apiId: 'test-api',
      },
    },
    expectedStatus: 400,
  },
  {
    name: 'Validation Error Handling',
    event: {
      httpMethod: 'POST',
      path: '/users',
      pathParameters: null,
      queryStringParameters: null,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (compatible; API-Test/1.0)',
      },
      body: JSON.stringify({
        // Missing required fields
        age: 25,
      }),
      isBase64Encoded: false,
      requestContext: {
        requestId: 'deployment-test-request-id',
        stage: 'dev',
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
async function runDeploymentTests() {
  console.log(`${colors.bold}${colors.blue}🚀 Running Deployment Tests${colors.reset}\n`);
  console.log(`${colors.yellow}Simulating API Gateway requests...${colors.reset}\n`);

  let passed = 0;
  let failed = 0;
  const results = [];

  for (const scenario of testScenarios) {
    try {
      console.log(`${colors.yellow}Testing: ${scenario.name}${colors.reset}`);
      
      const startTime = Date.now();
      const result = await handler(scenario.event, mockContext);
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      const success = result.statusCode === scenario.expectedStatus;
      
      if (success) {
        console.log(`${colors.green}✅ PASSED${colors.reset} - Status: ${result.statusCode} (${responseTime}ms)`);
        passed++;
      } else {
        console.log(`${colors.red}❌ FAILED${colors.reset} - Expected: ${scenario.expectedStatus}, Got: ${result.statusCode} (${responseTime}ms)`);
        failed++;
      }
      
      results.push({
        name: scenario.name,
        success,
        statusCode: result.statusCode,
        expectedStatus: scenario.expectedStatus,
        responseTime,
        response: result,
      });
      
    } catch (error) {
      console.log(`${colors.red}❌ ERROR${colors.reset} - ${error.message}`);
      failed++;
      
      results.push({
        name: scenario.name,
        success: false,
        error: error.message,
      });
    }
    
    console.log(''); // Empty line for readability
  }

  // Summary
  console.log(`${colors.bold}📊 Deployment Test Summary:${colors.reset}`);
  console.log(`${colors.green}✅ Passed: ${passed}${colors.reset}`);
  console.log(`${colors.red}❌ Failed: ${failed}${colors.reset}`);
  console.log(`Total: ${passed + failed}`);

  // Performance summary
  const successfulResults = results.filter(r => r.success && r.responseTime);
  if (successfulResults.length > 0) {
    const avgResponseTime = successfulResults.reduce((sum, r) => sum + r.responseTime, 0) / successfulResults.length;
    const maxResponseTime = Math.max(...successfulResults.map(r => r.responseTime));
    const minResponseTime = Math.min(...successfulResults.map(r => r.responseTime));
    
    console.log(`\n${colors.yellow}Performance Metrics:${colors.reset}`);
    console.log(`Average Response Time: ${avgResponseTime.toFixed(2)}ms`);
    console.log(`Min Response Time: ${minResponseTime}ms`);
    console.log(`Max Response Time: ${maxResponseTime}ms`);
  }

  if (failed > 0) {
    console.log(`\n${colors.red}❌ Some tests failed. Please review the issues above.${colors.reset}`);
    process.exit(1);
  } else {
    console.log(`\n${colors.green}🎉 All deployment tests passed! Your Lambda function is ready for deployment.${colors.reset}`);
    console.log(`\n${colors.blue}Next steps:${colors.reset}`);
    console.log(`1. Configure AWS credentials: ${colors.yellow}aws configure${colors.reset}`);
    console.log(`2. Deploy to development: ${colors.yellow}npm run deploy:dev${colors.reset}`);
    console.log(`3. Deploy to production: ${colors.yellow}npm run deploy:prod${colors.reset}`);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runDeploymentTests().catch(console.error);
}

module.exports = { runDeploymentTests, testScenarios, mockContext };
