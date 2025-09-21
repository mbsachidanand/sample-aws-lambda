/**
 * Main Lambda handler
 */

import { APIGatewayEvent, LambdaContext, APIResponse } from './types';
import { UserController } from './controllers/userController';
import { getConfig } from './config';
import { createLogger } from './utils/logger';
import { handleError } from './utils/errors';
import { createErrorResponse } from './utils/response';

// Initialize configuration
const config = getConfig();

// Initialize logger
const logger = createLogger(config, 'LambdaHandler');

// Initialize controller
const userController = new UserController(config);

/**
 * Main Lambda handler function
 * @param event API Gateway event
 * @param context Lambda context
 * @returns API Gateway response
 */
export const handler = async (
  event: APIGatewayEvent,
  context: LambdaContext
): Promise<APIResponse> => {
  try {
    logger.info('Lambda function invoked', {
      requestId: context.awsRequestId,
      httpMethod: event.httpMethod,
      path: event.path,
      userAgent: event.headers['User-Agent'] || 'Unknown',
    });

    // Handle CORS preflight requests
    if (event.httpMethod === 'OPTIONS') {
      return await userController.handleOptions(event, context);
    }

    // Route requests based on HTTP method and path
    const response = await routeRequest(event, context);

    logger.info('Lambda function completed successfully', {
      requestId: context.awsRequestId,
      statusCode: response.statusCode,
    });

    return response;
  } catch (error) {
    logger.error('Unexpected error in Lambda handler', {
      requestId: context.awsRequestId,
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
    });

    const appError = handleError(error);
    return createErrorResponse(appError);
  }
};

/**
 * Routes requests to appropriate controller methods
 * @param event API Gateway event
 * @param context Lambda context
 * @returns API Gateway response
 */
async function routeRequest(
  event: APIGatewayEvent,
  context: LambdaContext
): Promise<APIResponse> {
  const { httpMethod, path } = event;

  // Extract resource path (remove stage prefix if present)
  // For API Gateway, the path might include stage, but for direct testing it might not
  const pathParts = path.split('/').filter(part => part.length > 0);
  let resourcePath = path;
  
  // Handle serverless-offline proxy path format
  if (pathParts.length > 1 && pathParts[0] === 'dev') {
    resourcePath = '/' + pathParts.slice(1).join('/');
  } else if (pathParts.length > 1 && pathParts[0] !== 'users') {
    resourcePath = '/' + pathParts.slice(1).join('/');
  }

  logger.debug('Routing request', {
    httpMethod,
    path,
    resourcePath,
  });

  // Route based on HTTP method and path
  switch (httpMethod) {
    case 'GET':
      if (resourcePath.match(/^\/users\/[^/]+$/)) {
        // GET /users/{id}
        return await userController.getUser(event, context);
      }
      break;

    case 'POST':
      if (resourcePath === '/users') {
        // POST /users
        return await userController.createUser(event, context);
      }
      break;

    case 'PUT':
      if (resourcePath.match(/^\/users\/[^/]+$/)) {
        // PUT /users/{id}
        return await userController.updateUser(event, context);
      }
      break;

    case 'DELETE':
      if (resourcePath.match(/^\/users\/[^/]+$/)) {
        // DELETE /users/{id}
        return await userController.deleteUser(event, context);
      }
      break;

    default:
      break;
  }

  // If no route matches, return 404
  logger.warn('No route found for request', {
    httpMethod,
    path,
    resourcePath,
  });

  return createErrorResponse({
    message: 'Not Found',
    code: 'NOT_FOUND',
    statusCode: 404,
    details: undefined,
  });
}
