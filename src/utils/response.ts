/**
 * Response utilities for API Gateway
 */

import { APIResponse, AppError } from '../types';

/**
 * Creates a successful API Gateway response
 * @param data Response data
 * @param statusCode HTTP status code
 * @returns API Gateway response
 */
export const createSuccessResponse = <T>(
  data: T,
  statusCode: number = 200
): APIResponse => {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    },
    body: JSON.stringify({
      success: true,
      data,
    }),
  };
};

/**
 * Creates an error API Gateway response
 * @param error Error object
 * @param statusCode HTTP status code
 * @returns API Gateway response
 */
export const createErrorResponse = (
  error: AppError,
  statusCode?: number
): APIResponse => {
  const httpStatus = statusCode || error.statusCode;
  
  return {
    statusCode: httpStatus,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    },
    body: JSON.stringify({
      success: false,
      error: {
        message: error.message,
        code: error.code,
        ...(error.details && { details: error.details }),
      },
    }),
  };
};

/**
 * Creates a validation error response
 * @param message Error message
 * @param details Additional error details
 * @returns API Gateway response
 */
export const createValidationErrorResponse = (
  message: string,
  details?: Record<string, unknown>
): APIResponse => {
  return createErrorResponse({
    message,
    code: 'VALIDATION_ERROR',
    statusCode: 400,
    details,
  });
};

/**
 * Creates a not found error response
 * @param message Error message
 * @param details Additional error details
 * @returns API Gateway response
 */
export const createNotFoundErrorResponse = (
  message: string,
  details?: Record<string, unknown>
): APIResponse => {
  return createErrorResponse({
    message,
    code: 'NOT_FOUND',
    statusCode: 404,
    details,
  });
};

/**
 * Creates an internal server error response
 * @param message Error message
 * @param details Additional error details
 * @returns API Gateway response
 */
export const createInternalServerErrorResponse = (
  message: string,
  details?: Record<string, unknown>
): APIResponse => {
  return createErrorResponse({
    message,
    code: 'INTERNAL_SERVER_ERROR',
    statusCode: 500,
    details,
  });
};
