#!/bin/bash

echo "🔐 AWS Credentials Setup Helper"
echo "================================"
echo ""

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    echo "❌ AWS CLI not found. Please install it first:"
    echo "   brew install awscli"
    exit 1
fi

echo "✅ AWS CLI is installed"
echo ""

# Check if already configured
if aws sts get-caller-identity &> /dev/null; then
    echo "✅ AWS credentials are already configured!"
    echo ""
    echo "Current identity:"
    aws sts get-caller-identity
    echo ""
    echo "Ready to deploy! Run: npm run deploy:dev"
    exit 0
fi

echo "🔧 AWS credentials not configured yet."
echo ""
echo "To get your AWS credentials:"
echo "1. Go to AWS Console → IAM → Users"
echo "2. Create a new user with these policies:"
echo "   - AWSLambdaFullAccess"
echo "   - IAMFullAccess"
echo "   - AmazonAPIGatewayAdministrator"
echo "   - CloudFormationFullAccess"
echo "3. Create access key for CLI"
echo "4. Download the credentials"
echo ""
echo "Then run: aws configure"
echo ""
echo "After configuration, run this script again to verify."