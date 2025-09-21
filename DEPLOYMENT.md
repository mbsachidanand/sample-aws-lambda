# 🚀 AWS Lambda Deployment Guide

This guide will help you deploy your Lambda function to AWS.

## Prerequisites

### 1. Install AWS CLI

**macOS (using Homebrew):**
```bash
brew install awscli
```

**Windows:**
Download from: https://aws.amazon.com/cli/

**Linux:**
```bash
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install
```

### 2. Configure AWS Credentials

You have several options to configure AWS credentials:

#### Option A: AWS CLI Configuration
```bash
aws configure
```
Enter your:
- AWS Access Key ID
- AWS Secret Access Key
- Default region (e.g., us-east-1)
- Default output format (json)

#### Option B: Environment Variables
```bash
export AWS_ACCESS_KEY_ID=your_access_key_here
export AWS_SECRET_ACCESS_KEY=your_secret_key_here
export AWS_DEFAULT_REGION=us-east-1
```

#### Option C: AWS Credentials File
Create `~/.aws/credentials`:
```ini
[default]
aws_access_key_id = your_access_key_here
aws_secret_access_key = your_secret_key_here
```

Create `~/.aws/config`:
```ini
[default]
region = us-east-1
output = json
```

### 3. Get AWS Credentials

If you don't have AWS credentials:

1. **Create an AWS Account** (if you don't have one)
2. **Go to AWS IAM Console**
3. **Create a new user** with programmatic access
4. **Attach policies:**
   - `AWSLambdaFullAccess`
   - `IAMFullAccess`
   - `AmazonAPIGatewayAdministrator`
   - `CloudFormationFullAccess`
5. **Download the credentials** (Access Key ID and Secret Access Key)

## Deployment Steps

### 1. Verify AWS Credentials
```bash
aws sts get-caller-identity
```

### 2. Deploy to Development
```bash
npm run deploy:dev
```

### 3. Deploy to Production
```bash
npm run deploy:prod
```

### 4. Deploy with Custom Stage
```bash
npx serverless deploy --stage staging
```

## Deployment Commands

| Command | Description |
|---------|-------------|
| `npm run deploy:dev` | Deploy to development stage |
| `npm run deploy:prod` | Deploy to production stage |
| `npm run remove` | Remove the deployed stack |
| `npx serverless info` | Get deployment information |
| `npx serverless logs -f api` | View function logs |

## After Deployment

### 1. Get API Gateway URL
After successful deployment, you'll see output like:
```
endpoints:
  ANY - https://abc123.execute-api.us-east-1.amazonaws.com/dev/{proxy+}
  ANY - https://abc123.execute-api.us-east-1.amazonaws.com/dev/
```

### 2. Test the Deployed API
```bash
# Test create user
curl -X POST https://your-api-gateway-url/dev/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john.doe@example.com",
    "age": 30
  }'

# Test get user
curl https://your-api-gateway-url/dev/users/test-user-id

# Test update user
curl -X PUT https://your-api-gateway-url/dev/users/test-user-id \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe",
    "age": 31
  }'

# Test delete user
curl -X DELETE https://your-api-gateway-url/dev/users/test-user-id
```

### 3. Monitor the Function
- **AWS Lambda Console**: View function metrics and logs
- **CloudWatch Logs**: Detailed logging information
- **API Gateway Console**: Monitor API usage and errors

## Troubleshooting

### Common Issues

1. **Credentials not found**
   - Ensure AWS CLI is installed and configured
   - Check environment variables are set correctly

2. **Permission denied**
   - Verify IAM user has required permissions
   - Check if the user has Lambda and API Gateway access

3. **Region mismatch**
   - Ensure the region in serverless.yml matches your AWS region
   - Update `provider.region` in serverless.yml if needed

4. **Function timeout**
   - Increase timeout in serverless.yml
   - Check function logs for performance issues

### Useful Commands

```bash
# View function logs
npx serverless logs -f api --tail

# Get function information
npx serverless info

# Invoke function directly
npx serverless invoke -f api --data '{"httpMethod":"GET","path":"/users/test"}'

# Remove deployment
npx serverless remove
```

## Environment Variables

The function uses these environment variables (configured in serverless.yml):

- `NODE_ENV`: Environment (development/staging/production)
- `LOG_LEVEL`: Log level (error/warn/info/debug)
- `API_TIMEOUT`: API timeout in milliseconds
- `MAX_RETRIES`: Maximum number of retries
- `AWS_REGION`: AWS region

## Cost Optimization

- **Memory**: Set to 256MB (default) for most use cases
- **Timeout**: Set to 30 seconds (default)
- **Log Retention**: Set to 14 days (configured in serverless.yml)
- **Cold Start**: Consider provisioned concurrency for production

## Security Best Practices

- Use IAM roles with minimal required permissions
- Enable API Gateway throttling
- Use VPC endpoints if accessing private resources
- Enable CloudTrail for audit logging
- Use AWS Secrets Manager for sensitive data

## Next Steps

1. Set up monitoring and alerting
2. Configure custom domain name
3. Set up CI/CD pipeline
4. Add authentication and authorization
5. Implement rate limiting
6. Set up backup and disaster recovery

For more information, visit the [Serverless Framework documentation](https://www.serverless.com/framework/docs/).
