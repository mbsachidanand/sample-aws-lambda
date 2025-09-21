# 🚀 Sample AWS Lambda - Production Ready

A comprehensive, production-ready AWS Lambda function built with TypeScript, featuring a complete REST API for user management with testing, deployment, and monitoring capabilities.

## ✨ Features

- **🔧 TypeScript** - Full type safety and modern JavaScript features
- **⚡ Serverless Framework** - Easy deployment and management
- **🧪 Comprehensive Testing** - Unit tests, integration tests, load tests
- **🏠 Local Development** - serverless-offline for local API testing
- **📊 Monitoring** - Structured logging and error handling
- **🎨 Code Quality** - ESLint, Prettier, and strict TypeScript config
- **🔒 Security** - Input validation, error handling, CORS support
- **📚 Documentation** - Complete setup and deployment guides

## 🏗️ Architecture

```
src/
├── config/          # Environment configuration
├── controllers/     # HTTP request handlers (REST API)
├── services/        # Business logic layer
├── types/          # TypeScript interfaces and types
├── utils/          # Utility functions (errors, responses)
└── handler.ts      # Lambda entry point with routing
```

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Build Project
```bash
npm run build
```

### 3. Run Tests
```bash
# Unit tests
npm test

# All tests (unit + local + load)
npm run test:all
```

### 4. Local Development
```bash
# Start local API server
npm run start

# Test with cURL
npm run test:curl
```

### 5. Deploy to AWS
```bash
# Deploy to development
npm run deploy:dev

# Deploy to production
npm run deploy:prod
```

## 📋 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/users` | List all users |
| `POST` | `/users` | Create new user |
| `GET` | `/users/{id}` | Get user by ID |
| `PUT` | `/users/{id}` | Update user |
| `DELETE` | `/users/{id}` | Delete user |
| `OPTIONS` | `/*` | CORS preflight |

### Example Usage

```bash
# Create user
curl -X POST https://your-api-gateway-url/users \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","age":30}'

# Get user
curl https://your-api-gateway-url/users/user-id

# Update user
curl -X PUT https://your-api-gateway-url/users/user-id \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","age":31}'

# Delete user
curl -X DELETE https://your-api-gateway-url/users/user-id
```

## 🧪 Testing

### Test Types
- **Unit Tests** - Jest-based testing of individual functions
- **Integration Tests** - Local Lambda function testing
- **Load Tests** - Performance testing with concurrent requests
- **API Tests** - cURL-based endpoint testing

### Running Tests
```bash
# Unit tests only
npm test

# Watch mode for development
npm run test:watch

# Local integration tests
npm run test:local

# Load testing
npm run test:load

# cURL API tests
npm run test:curl

# Run all tests
npm run test:all
```

## 🚀 Deployment

### Prerequisites
1. AWS CLI installed and configured
2. AWS account with appropriate permissions
3. Node.js 18+ installed

### AWS Setup
```bash
# Install AWS CLI (macOS)
brew install awscli

# Configure credentials
aws configure

# Verify setup
./setup-aws.sh
```

### Deploy Commands
```bash
# Deploy to development
npm run deploy:dev

# Deploy to production
npm run deploy:prod

# Remove deployment
npm run remove
```

## 📚 Documentation

- **[DEPLOYMENT.md](DEPLOYMENT.md)** - Detailed AWS deployment guide
- **[TESTING.md](TESTING.md)** - Comprehensive testing documentation
- **[setup-aws.sh](setup-aws.sh)** - AWS CLI setup helper script

## 🛠️ Development

### Code Quality
```bash
# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format
```

### Project Scripts
```bash
npm run build          # Build TypeScript
npm run dev            # Watch mode build
npm run start          # Start local server
npm run start:dev      # Start with dev stage
npm run deploy         # Deploy to default stage
npm run deploy:dev     # Deploy to development
npm run deploy:prod    # Deploy to production
npm run remove         # Remove deployment
```

## 🔧 Configuration

### Environment Variables
```bash
NODE_ENV=development
LOG_LEVEL=info
API_TIMEOUT=30000
MAX_RETRIES=3
AWS_REGION=us-east-1
```

### TypeScript Configuration
- Strict type checking enabled
- Modern ES2020 target
- Path mapping for clean imports
- Comprehensive type definitions

## 📊 Monitoring & Logging

- **Structured Logging** - JSON-formatted logs with request IDs
- **Error Tracking** - Custom error types with detailed context
- **Performance Metrics** - Request duration and memory usage
- **CloudWatch Integration** - Automatic log forwarding to AWS CloudWatch

## 🔒 Security Features

- **Input Validation** - Comprehensive request validation
- **Error Handling** - Secure error responses without sensitive data
- **CORS Support** - Configurable cross-origin resource sharing
- **Type Safety** - TypeScript prevents common security issues

## 📈 Performance

- **Cold Start Optimization** - Minimal dependencies and efficient code
- **Memory Management** - Optimized for Lambda execution environment
- **Concurrent Handling** - Supports multiple simultaneous requests
- **Load Testing** - Built-in performance testing tools

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests: `npm run test:all`
5. Submit a pull request

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Issues** - Report bugs and request features
- **Documentation** - Check the docs/ folder for detailed guides
- **Testing** - Run `npm run test:all` to verify everything works

---

**Built with ❤️ using TypeScript, AWS Lambda, and Serverless Framework**