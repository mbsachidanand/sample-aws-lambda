# 🧪 Testing Guide for AWS Lambda

This guide covers all the different ways to test your AWS Lambda function before and after deployment.

## 📋 Table of Contents

1. [Unit Tests](#unit-tests)
2. [Local Testing](#local-testing)
3. [Integration Testing](#integration-testing)
4. [Load Testing](#load-testing)
5. [Deployed Testing](#deployed-testing)
6. [Testing Best Practices](#testing-best-practices)

## 🔬 Unit Tests

Unit tests verify individual functions and components in isolation.

### Running Unit Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm test -- --coverage

# Run specific test file
npm test -- src/handler.test.ts
```

### Test Structure

The project includes comprehensive unit tests for:
- ✅ Lambda handler function
- ✅ User service methods
- ✅ Error handling
- ✅ Input validation
- ✅ Response formatting

## 🏠 Local Testing

Test your Lambda function locally without deploying to AWS.

### Method 1: Serverless Offline

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Start local server
npm run start

# Or start with development stage
npm run start:dev
```

This will start a local server at `http://localhost:3000` that mimics API Gateway.

### Method 2: Direct Function Testing

```bash
# Build the project
npm run build

# Run local tests
node test/local-test.js
```

### Method 3: Manual Testing with cURL

```bash
# Test CORS
curl -X OPTIONS http://localhost:3000/users

# Create a user
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john.doe@example.com",
    "age": 30
  }'

# Get a user
curl http://localhost:3000/users/test-user-id

# Update a user
curl -X PUT http://localhost:3000/users/test-user-id \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe",
    "age": 31
  }'

# Delete a user
curl -X DELETE http://localhost:3000/users/test-user-id
```

## 🔗 Integration Testing

Test the complete flow from API Gateway to Lambda function.

### Using cURL Test Script

```bash
# Make the script executable
chmod +x test/curl-tests.sh

# Test against local server
./test/curl-tests.sh http://localhost:3000

# Test against deployed API
./test/curl-tests.sh https://your-api-gateway-url

# Test specific stage
./test/curl-tests.sh https://your-api-gateway-url prod
```

### Manual Integration Testing

1. **Deploy to development stage**:
   ```bash
   npm run deploy:dev
   ```

2. **Get the API Gateway URL** from the deployment output

3. **Test the endpoints**:
   ```bash
   # Replace with your actual API Gateway URL
   API_URL="https://abc123.execute-api.us-east-1.amazonaws.com/dev"
   
   # Test create user
   curl -X POST $API_URL/users \
     -H "Content-Type: application/json" \
     -d '{
       "name": "Integration Test User",
       "email": "integration@example.com",
       "age": 25
     }'
   ```

## ⚡ Load Testing

Test the performance and scalability of your Lambda function.

### Running Load Tests

```bash
# Build the project
npm run build

# Run load test
node test/load-test.js
```

### Load Test Configuration

You can modify the load test parameters in `test/load-test.js`:

```javascript
const config = {
  totalRequests: 100,        // Total number of requests
  concurrentRequests: 10,    // Number of concurrent requests
  delayBetweenBatches: 100,  // Delay between batches (ms)
};
```

### Load Test Metrics

The load test provides:
- ✅ Total requests and success rate
- ✅ Average, min, max response times
- ✅ 95th and 99th percentile response times
- ✅ Requests per second
- ✅ Error count and types

## 🌐 Deployed Testing

Test your Lambda function after deployment to AWS.

### 1. Test via API Gateway

```bash
# Get your API Gateway URL from deployment output
API_URL="https://your-api-gateway-url"

# Test all endpoints
./test/curl-tests.sh $API_URL
```

### 2. Test via AWS Console

1. Go to AWS Lambda console
2. Find your function
3. Go to "Test" tab
4. Create a test event
5. Run the test

### 3. Test via AWS CLI

```bash
# Test the function directly
aws lambda invoke \
  --function-name your-function-name \
  --payload '{"httpMethod":"GET","path":"/users/test-id"}' \
  response.json

# View the response
cat response.json
```

## 🎯 Testing Best Practices

### 1. Test Coverage

- ✅ Unit tests for all business logic
- ✅ Integration tests for API endpoints
- ✅ Error handling tests
- ✅ Input validation tests
- ✅ Load tests for performance

### 2. Test Data

- Use realistic test data
- Test edge cases and error conditions
- Use different data types and formats
- Test with missing and invalid data

### 3. Environment Testing

- Test in development environment first
- Test in staging environment before production
- Use different configurations for different environments
- Test with different AWS regions

### 4. Monitoring and Logging

- Enable CloudWatch logging
- Monitor function metrics
- Set up alarms for errors
- Track performance metrics

### 5. Security Testing

- Test authentication and authorization
- Test input sanitization
- Test rate limiting
- Test CORS configuration

## 🚨 Common Issues and Solutions

### Issue: Tests fail with "Cannot find module"

**Solution**: Make sure to build the project first:
```bash
npm run build
```

### Issue: Local server won't start

**Solution**: Check if port 3000 is available:
```bash
lsof -i :3000
# Kill the process if needed
kill -9 <PID>
```

### Issue: CORS errors in browser

**Solution**: Check CORS headers in response:
```bash
curl -H "Origin: https://example.com" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type" \
  -X OPTIONS \
  http://localhost:3000/users
```

### Issue: Function timeout

**Solution**: Increase timeout in `serverless.yml`:
```yaml
provider:
  timeout: 30  # seconds
```

## 📊 Test Results Interpretation

### Good Performance Indicators

- ✅ Success rate > 99%
- ✅ Average response time < 500ms
- ✅ 95th percentile < 1000ms
- ✅ No memory errors
- ✅ No timeout errors

### Warning Signs

- ⚠️ Success rate < 95%
- ⚠️ Average response time > 2000ms
- ⚠️ High error rate
- ⚠️ Memory usage > 80%
- ⚠️ Cold start issues

## 🔧 Debugging Tips

1. **Check CloudWatch Logs** for detailed error information
2. **Use console.log** for debugging (remove in production)
3. **Test with minimal payloads** first
4. **Check IAM permissions** for Lambda execution
5. **Verify environment variables** are set correctly

## 📝 Test Checklist

Before deploying to production:

- [ ] All unit tests pass
- [ ] Integration tests pass
- [ ] Load tests show good performance
- [ ] Error handling works correctly
- [ ] CORS is configured properly
- [ ] Input validation works
- [ ] Logging is working
- [ ] Monitoring is set up
- [ ] Security tests pass
- [ ] Documentation is updated

## 🎉 Conclusion

Comprehensive testing ensures your Lambda function works correctly and performs well in production. Use this guide to test your function thoroughly before deployment.

For questions or issues, check the logs and use the debugging tips provided above.
