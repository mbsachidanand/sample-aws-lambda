/**
 * Load testing utility for the Lambda function
 * This script performs load testing to check performance
 */

const { handler } = require('../dist/handler');

// Mock Lambda context
const mockContext = {
  functionName: 'load-test-function',
  functionVersion: '1',
  invokedFunctionArn: 'arn:aws:lambda:us-east-1:123456789012:function:load-test-function',
  memoryLimitInMB: '256',
  awsRequestId: 'load-test-request-id',
  logGroupName: '/aws/lambda/load-test-function',
  logStreamName: '2023/01/01/[$LATEST]load-test-stream',
  getRemainingTimeInMillis: () => 30000,
};

// Test event for load testing
const testEvent = {
  httpMethod: 'POST',
  path: '/users',
  pathParameters: null,
  queryStringParameters: null,
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: 'Load Test User',
    email: 'loadtest@example.com',
    age: 25,
  }),
  isBase64Encoded: false,
  requestContext: {
    requestId: 'load-test-request-id',
    stage: 'test',
    httpMethod: 'POST',
    path: '/users',
    accountId: '123456789012',
    apiId: 'test-api',
  },
};

// Load test configuration
const config = {
  totalRequests: 100,
  concurrentRequests: 10,
  delayBetweenBatches: 100, // milliseconds
};

// Statistics tracking
const stats = {
  total: 0,
  successful: 0,
  failed: 0,
  errors: 0,
  responseTimes: [],
  startTime: null,
  endTime: null,
};

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m',
};

// Function to execute a single request
async function executeRequest(requestId) {
  const startTime = Date.now();
  
  try {
    const result = await handler(testEvent, mockContext);
    const endTime = Date.now();
    const responseTime = endTime - startTime;
    
    stats.responseTimes.push(responseTime);
    
    if (result.statusCode >= 200 && result.statusCode < 300) {
      stats.successful++;
    } else {
      stats.failed++;
    }
    
    return { success: true, responseTime, statusCode: result.statusCode };
  } catch (error) {
    const endTime = Date.now();
    const responseTime = endTime - startTime;
    
    stats.responseTimes.push(responseTime);
    stats.errors++;
    
    return { success: false, responseTime, error: error.message };
  }
}

// Function to execute a batch of requests
async function executeBatch(batchNumber, batchSize) {
  const promises = [];
  
  for (let i = 0; i < batchSize; i++) {
    const requestId = (batchNumber * config.concurrentRequests) + i + 1;
    promises.push(executeRequest(requestId));
  }
  
  return Promise.all(promises);
}

// Function to calculate statistics
function calculateStats() {
  const responseTimes = stats.responseTimes.sort((a, b) => a - b);
  const totalTime = stats.endTime - stats.startTime;
  
  const avgResponseTime = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
  const minResponseTime = responseTimes[0];
  const maxResponseTime = responseTimes[responseTimes.length - 1];
  const medianResponseTime = responseTimes[Math.floor(responseTimes.length / 2)];
  const p95ResponseTime = responseTimes[Math.floor(responseTimes.length * 0.95)];
  const p99ResponseTime = responseTimes[Math.floor(responseTimes.length * 0.99)];
  
  const requestsPerSecond = (stats.total / totalTime) * 1000;
  const successRate = (stats.successful / stats.total) * 100;
  
  return {
    totalTime,
    avgResponseTime,
    minResponseTime,
    maxResponseTime,
    medianResponseTime,
    p95ResponseTime,
    p99ResponseTime,
    requestsPerSecond,
    successRate,
  };
}

// Function to display results
function displayResults() {
  const calculatedStats = calculateStats();
  
  console.log(`${colors.bold}${colors.blue}📊 Load Test Results${colors.reset}\n`);
  
  console.log(`${colors.yellow}Configuration:${colors.reset}`);
  console.log(`  Total Requests: ${config.totalRequests}`);
  console.log(`  Concurrent Requests: ${config.concurrentRequests}`);
  console.log(`  Delay Between Batches: ${config.delayBetweenBatches}ms\n`);
  
  console.log(`${colors.yellow}Summary:${colors.reset}`);
  console.log(`  Total Requests: ${stats.total}`);
  console.log(`  Successful: ${colors.green}${stats.successful}${colors.reset}`);
  console.log(`  Failed: ${colors.red}${stats.failed}${colors.reset}`);
  console.log(`  Errors: ${colors.red}${stats.errors}${colors.reset}`);
  console.log(`  Success Rate: ${colors.green}${calculatedStats.successRate.toFixed(2)}%${colors.reset}\n`);
  
  console.log(`${colors.yellow}Performance:${colors.reset}`);
  console.log(`  Total Time: ${calculatedStats.totalTime}ms`);
  console.log(`  Requests/Second: ${calculatedStats.requestsPerSecond.toFixed(2)}`);
  console.log(`  Average Response Time: ${calculatedStats.avgResponseTime.toFixed(2)}ms`);
  console.log(`  Min Response Time: ${calculatedStats.minResponseTime}ms`);
  console.log(`  Max Response Time: ${calculatedStats.maxResponseTime}ms`);
  console.log(`  Median Response Time: ${calculatedStats.medianResponseTime}ms`);
  console.log(`  95th Percentile: ${calculatedStats.p95ResponseTime}ms`);
  console.log(`  99th Percentile: ${calculatedStats.p99ResponseTime}ms\n`);
  
  // Performance assessment
  if (calculatedStats.successRate >= 99 && calculatedStats.avgResponseTime < 1000) {
    console.log(`${colors.green}🎉 Excellent performance!${colors.reset}`);
  } else if (calculatedStats.successRate >= 95 && calculatedStats.avgResponseTime < 2000) {
    console.log(`${colors.yellow}⚠️  Good performance, but could be improved${colors.reset}`);
  } else {
    console.log(`${colors.red}❌ Performance needs improvement${colors.reset}`);
  }
}

// Main load test function
async function runLoadTest() {
  console.log(`${colors.bold}${colors.blue}🚀 Starting Load Test${colors.reset}\n`);
  
  stats.startTime = Date.now();
  
  const totalBatches = Math.ceil(config.totalRequests / config.concurrentRequests);
  
  for (let batch = 0; batch < totalBatches; batch++) {
    const remainingRequests = config.totalRequests - (batch * config.concurrentRequests);
    const batchSize = Math.min(config.concurrentRequests, remainingRequests);
    
    console.log(`${colors.yellow}Executing batch ${batch + 1}/${totalBatches} (${batchSize} requests)${colors.reset}`);
    
    await executeBatch(batch, batchSize);
    stats.total += batchSize;
    
    // Add delay between batches (except for the last batch)
    if (batch < totalBatches - 1) {
      await new Promise(resolve => setTimeout(resolve, config.delayBetweenBatches));
    }
  }
  
  stats.endTime = Date.now();
  
  displayResults();
}

// Run load test if this file is executed directly
if (require.main === module) {
  runLoadTest().catch(console.error);
}

module.exports = { runLoadTest, executeRequest, calculateStats };
