/**
 * Application configuration management
 */

import { AppConfig } from '../types';

/**
 * Loads configuration from environment variables
 * @returns Application configuration object
 */
export const loadConfig = (): AppConfig => {
  const nodeEnv = process.env['NODE_ENV'] || 'development';
  const logLevel = process.env['LOG_LEVEL'] || 'info';
  const apiTimeout = parseInt(process.env['API_TIMEOUT'] || '30000', 10);
  const maxRetries = parseInt(process.env['MAX_RETRIES'] || '3', 10);
  const region = process.env['AWS_REGION'] || 'us-east-1';

  // Validate configuration
  if (isNaN(apiTimeout) || apiTimeout <= 0) {
    throw new Error('API_TIMEOUT must be a positive number');
  }

  if (isNaN(maxRetries) || maxRetries < 0) {
    throw new Error('MAX_RETRIES must be a non-negative number');
  }

  return {
    nodeEnv,
    logLevel,
    apiTimeout,
    maxRetries,
    region,
  };
};

/**
 * Gets the current configuration
 * @returns Application configuration object
 */
export const getConfig = (): AppConfig => {
  return loadConfig();
};
