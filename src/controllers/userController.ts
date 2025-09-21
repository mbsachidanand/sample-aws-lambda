/**
 * User controller for handling HTTP requests
 */

import { APIGatewayEvent, LambdaContext } from '../types';
import { UserService } from '../services/userService';
import { createLogger } from '../utils/logger';
import { handleError } from '../utils/errors';
import {
  createSuccessResponse,
  createErrorResponse,
  createValidationErrorResponse,
} from '../utils/response';
import { AppConfig } from '../types';

export class UserController {
  private userService: UserService;
  private logger = createLogger(this.config, 'UserController');

  constructor(private config: AppConfig) {
    this.userService = new UserService(config);
  }

  /**
   * Handles GET /users/{id} requests
   * @param event API Gateway event
   * @param context Lambda context
   * @returns API Gateway response
   */
  async getUser(event: APIGatewayEvent, context: LambdaContext) {
    try {
      this.logger.info('Handling GET user request', {
        requestId: context.awsRequestId,
        pathParameters: event.pathParameters,
      });

      // Handle both direct API Gateway and serverless-offline path parameters
      let userId = event.pathParameters?.['id'];
      if (!userId && event.pathParameters?.['proxy']) {
        // Extract ID from proxy path (serverless-offline format)
        const proxyPath = event.pathParameters['proxy'];
        const pathParts = proxyPath.split('/');
        if (pathParts.length >= 2 && pathParts[0] === 'users') {
          userId = pathParts[1];
        }
      }

      if (!userId) {
        return createValidationErrorResponse('User ID is required');
      }

      const result = await this.userService.getUserById(userId);

      if (!result.success) {
        return createErrorResponse(result.error!);
      }

      return createSuccessResponse(result.data);
    } catch (error) {
      this.logger.error('Error in getUser handler', {
        requestId: context.awsRequestId,
        error: error instanceof Error ? error.message : 'Unknown error',
      });

      const appError = handleError(error);
      return createErrorResponse(appError);
    }
  }

  /**
   * Handles POST /users requests
   * @param event API Gateway event
   * @param context Lambda context
   * @returns API Gateway response
   */
  async createUser(event: APIGatewayEvent, context: LambdaContext) {
    try {
      this.logger.info('Handling POST user request', {
        requestId: context.awsRequestId,
      });

      if (!event.body) {
        return createValidationErrorResponse('Request body is required');
      }

      let userData;
      try {
        userData = JSON.parse(event.body);
      } catch (parseError) {
        return createValidationErrorResponse('Invalid JSON in request body');
      }

      const result = await this.userService.createUser(userData);

      if (!result.success) {
        return createErrorResponse(result.error!);
      }

      return createSuccessResponse(result.data, 201);
    } catch (error) {
      this.logger.error('Error in createUser handler', {
        requestId: context.awsRequestId,
        error: error instanceof Error ? error.message : 'Unknown error',
      });

      const appError = handleError(error);
      return createErrorResponse(appError);
    }
  }

  /**
   * Handles PUT /users/{id} requests
   * @param event API Gateway event
   * @param context Lambda context
   * @returns API Gateway response
   */
  async updateUser(event: APIGatewayEvent, context: LambdaContext) {
    try {
      this.logger.info('Handling PUT user request', {
        requestId: context.awsRequestId,
        pathParameters: event.pathParameters,
      });

      // Handle both direct API Gateway and serverless-offline path parameters
      let userId = event.pathParameters?.['id'];
      if (!userId && event.pathParameters?.['proxy']) {
        // Extract ID from proxy path (serverless-offline format)
        const proxyPath = event.pathParameters['proxy'];
        const pathParts = proxyPath.split('/');
        if (pathParts.length >= 2 && pathParts[0] === 'users') {
          userId = pathParts[1];
        }
      }

      if (!userId) {
        return createValidationErrorResponse('User ID is required');
      }

      if (!event.body) {
        return createValidationErrorResponse('Request body is required');
      }

      let updateData;
      try {
        updateData = JSON.parse(event.body);
      } catch (parseError) {
        return createValidationErrorResponse('Invalid JSON in request body');
      }

      const result = await this.userService.updateUser(userId, updateData);

      if (!result.success) {
        return createErrorResponse(result.error!);
      }

      return createSuccessResponse(result.data);
    } catch (error) {
      this.logger.error('Error in updateUser handler', {
        requestId: context.awsRequestId,
        error: error instanceof Error ? error.message : 'Unknown error',
      });

      const appError = handleError(error);
      return createErrorResponse(appError);
    }
  }

  /**
   * Handles DELETE /users/{id} requests
   * @param event API Gateway event
   * @param context Lambda context
   * @returns API Gateway response
   */
  async deleteUser(event: APIGatewayEvent, context: LambdaContext) {
    try {
      this.logger.info('Handling DELETE user request', {
        requestId: context.awsRequestId,
        pathParameters: event.pathParameters,
      });

      // Handle both direct API Gateway and serverless-offline path parameters
      let userId = event.pathParameters?.['id'];
      if (!userId && event.pathParameters?.['proxy']) {
        // Extract ID from proxy path (serverless-offline format)
        const proxyPath = event.pathParameters['proxy'];
        const pathParts = proxyPath.split('/');
        if (pathParts.length >= 2 && pathParts[0] === 'users') {
          userId = pathParts[1];
        }
      }

      if (!userId) {
        return createValidationErrorResponse('User ID is required');
      }

      const result = await this.userService.deleteUser(userId);

      if (!result.success) {
        return createErrorResponse(result.error!);
      }

      return createSuccessResponse(result.data);
    } catch (error) {
      this.logger.error('Error in deleteUser handler', {
        requestId: context.awsRequestId,
        error: error instanceof Error ? error.message : 'Unknown error',
      });

      const appError = handleError(error);
      return createErrorResponse(appError);
    }
  }

  /**
   * Handles OPTIONS requests for CORS
   * @param event API Gateway event
   * @param context Lambda context
   * @returns API Gateway response
   */
  async handleOptions(_event: APIGatewayEvent, context: LambdaContext) {
    this.logger.info('Handling OPTIONS request', {
      requestId: context.awsRequestId,
    });

    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
      },
      body: '',
    };
  }
}
