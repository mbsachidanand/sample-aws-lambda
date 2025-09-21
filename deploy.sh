#!/bin/bash

# AWS Lambda Deployment Script
# This script helps deploy the Lambda function to AWS

set -e  # Exit on any error

echo "🚀 Starting AWS Lambda deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if required tools are installed
check_dependencies() {
    print_status "Checking dependencies..."
    
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js 18+ first."
        exit 1
    fi
    
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed. Please install npm first."
        exit 1
    fi
    
    if ! command -v aws &> /dev/null; then
        print_warning "AWS CLI is not installed. You'll need it for some deployment methods."
    fi
    
    print_status "Dependencies check completed."
}

# Install dependencies
install_dependencies() {
    print_status "Installing dependencies..."
    npm install
    print_status "Dependencies installed successfully."
}

# Build the project
build_project() {
    print_status "Building the project..."
    npm run build
    print_status "Project built successfully."
}

# Run tests
run_tests() {
    print_status "Running tests..."
    if npm test; then
        print_status "All tests passed."
    else
        print_error "Tests failed. Please fix the issues before deploying."
        exit 1
    fi
}

# Deploy using Serverless Framework
deploy_serverless() {
    local stage=${1:-dev}
    
    print_status "Deploying using Serverless Framework to stage: $stage"
    
    if [ "$stage" = "prod" ]; then
        print_warning "Deploying to PRODUCTION stage. Are you sure? (y/N)"
        read -r confirmation
        if [[ ! $confirmation =~ ^[Yy]$ ]]; then
            print_status "Deployment cancelled."
            exit 0
        fi
    fi
    
    if npx serverless deploy --stage "$stage"; then
        print_status "Deployment successful!"
        print_status "API Gateway URL will be displayed above."
    else
        print_error "Deployment failed. Check the logs above."
        exit 1
    fi
}

# Deploy using AWS CLI
deploy_aws_cli() {
    local function_name=${1:-sample-aws-lambda}
    local role_arn=${2}
    
    if [ -z "$role_arn" ]; then
        print_error "Role ARN is required for AWS CLI deployment."
        print_error "Usage: ./deploy.sh aws-cli <function-name> <role-arn>"
        exit 1
    fi
    
    print_status "Deploying using AWS CLI..."
    
    # Create deployment package
    print_status "Creating deployment package..."
    cd dist
    zip -r ../lambda-deployment.zip .
    cd ..
    
    # Check if function exists
    if aws lambda get-function --function-name "$function_name" &> /dev/null; then
        print_status "Updating existing function: $function_name"
        aws lambda update-function-code \
            --function-name "$function_name" \
            --zip-file fileb://lambda-deployment.zip
    else
        print_status "Creating new function: $function_name"
        aws lambda create-function \
            --function-name "$function_name" \
            --runtime nodejs18.x \
            --role "$role_arn" \
            --handler handler.handler \
            --zip-file fileb://lambda-deployment.zip \
            --timeout 30 \
            --memory-size 256 \
            --environment Variables='{
                "NODE_ENV":"production",
                "LOG_LEVEL":"info",
                "API_TIMEOUT":"30000",
                "MAX_RETRIES":"3"
            }'
    fi
    
    # Clean up
    rm -f lambda-deployment.zip
    
    print_status "Deployment successful!"
    print_status "Function ARN: $(aws lambda get-function --function-name "$function_name" --query 'Configuration.FunctionArn' --output text)"
}

# Main deployment function
main() {
    local deployment_method=${1:-serverless}
    local stage=${2:-dev}
    local function_name=${3:-sample-aws-lambda}
    local role_arn=${4}
    
    print_status "Starting deployment process..."
    
    check_dependencies
    install_dependencies
    build_project
    run_tests
    
    case $deployment_method in
        "serverless")
            deploy_serverless "$stage"
            ;;
        "aws-cli")
            deploy_aws_cli "$function_name" "$role_arn"
            ;;
        *)
            print_error "Invalid deployment method. Use 'serverless' or 'aws-cli'"
            print_error "Usage:"
            print_error "  ./deploy.sh serverless [stage]"
            print_error "  ./deploy.sh aws-cli [function-name] [role-arn]"
            exit 1
            ;;
    esac
    
    print_status "Deployment completed successfully! 🎉"
}

# Show usage if no arguments
if [ $# -eq 0 ]; then
    echo "AWS Lambda Deployment Script"
    echo ""
    echo "Usage:"
    echo "  ./deploy.sh serverless [stage]                    # Deploy using Serverless Framework"
    echo "  ./deploy.sh aws-cli [function-name] [role-arn]    # Deploy using AWS CLI"
    echo ""
    echo "Examples:"
    echo "  ./deploy.sh serverless dev                        # Deploy to dev stage"
    echo "  ./deploy.sh serverless prod                       # Deploy to prod stage"
    echo "  ./deploy.sh aws-cli my-lambda arn:aws:iam::123456789012:role/lambda-role"
    echo ""
    echo "Prerequisites:"
    echo "  - Node.js 18+"
    echo "  - npm"
    echo "  - AWS CLI (for aws-cli method)"
    echo "  - AWS credentials configured"
    exit 0
fi

# Run main function with all arguments
main "$@"
