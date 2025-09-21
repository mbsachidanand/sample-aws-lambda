#!/bin/bash

# cURL Test Script for AWS Lambda API
# This script tests the deployed Lambda function using cURL

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
API_URL=${1:-"http://localhost:3000"}
STAGE=${2:-"dev"}

echo -e "${BLUE}🧪 Testing AWS Lambda API${NC}"
echo -e "API URL: ${YELLOW}$API_URL${NC}"
echo -e "Stage: ${YELLOW}$STAGE${NC}"
echo ""

# Function to test API endpoint
test_endpoint() {
    local method=$1
    local path=$2
    local data=$3
    local expected_status=$4
    local description=$5
    
    echo -e "${YELLOW}Testing: $description${NC}"
    echo -e "Request: ${BLUE}$method $path${NC}"
    
    if [ -n "$data" ]; then
        response=$(curl -s -w "\n%{http_code}" -X "$method" \
            -H "Content-Type: application/json" \
            -d "$data" \
            "$API_URL$path")
    else
        response=$(curl -s -w "\n%{http_code}" -X "$method" \
            -H "Content-Type: application/json" \
            "$API_URL$path")
    fi
    
    # Extract status code (last line)
    status_code=$(echo "$response" | tail -n1)
    # Extract body (all lines except last)
    body=$(echo "$response" | head -n -1)
    
    if [ "$status_code" = "$expected_status" ]; then
        echo -e "${GREEN}✅ PASSED${NC} - Status: $status_code"
    else
        echo -e "${RED}❌ FAILED${NC} - Expected: $expected_status, Got: $status_code"
    fi
    
    echo -e "Response: ${BLUE}$body${NC}"
    echo ""
}

# Test cases
echo -e "${BLUE}🚀 Starting API Tests...${NC}"
echo ""

# 1. CORS Preflight
test_endpoint "OPTIONS" "/users" "" "200" "CORS Preflight Request"

# 2. Create User
test_endpoint "POST" "/users" '{
    "name": "John Doe",
    "email": "john.doe@example.com",
    "age": 30
}' "201" "Create User"

# 3. Get User (using a test ID)
test_endpoint "GET" "/users/test-user-id" "" "200" "Get User"

# 4. Update User
test_endpoint "PUT" "/users/test-user-id" '{
    "name": "Jane Doe",
    "age": 31
}' "200" "Update User"

# 5. Delete User
test_endpoint "DELETE" "/users/test-user-id" "" "200" "Delete User"

# 6. Error Cases
test_endpoint "POST" "/users" '{
    "age": 30
}' "400" "Create User - Missing Required Fields"

test_endpoint "POST" "/users" 'invalid json' "400" "Create User - Invalid JSON"

test_endpoint "GET" "/users/not-found" "" "404" "Get User - Not Found"

# 7. Invalid Endpoints
test_endpoint "GET" "/invalid-path" "" "404" "Invalid Endpoint"

echo -e "${GREEN}🎉 API Tests Completed!${NC}"
echo ""
echo -e "${YELLOW}💡 Tips:${NC}"
echo -e "  - To test against deployed API, run: ${BLUE}./test/curl-tests.sh https://your-api-gateway-url${NC}"
echo -e "  - To test locally, run: ${BLUE}./test/curl-tests.sh http://localhost:3000${NC}"
echo -e "  - To test specific stage: ${BLUE}./test/curl-tests.sh https://your-api-gateway-url prod${NC}"
