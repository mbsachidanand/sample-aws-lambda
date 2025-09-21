/**
 * User service for business logic
 */

import { User, CreateUserRequest, UpdateUserRequest, ServiceResponse } from '../types';
import { ValidationError, NotFoundError, InternalServerError } from '../utils/errors';
import { createLogger } from '../utils/logger';
import { AppConfig } from '../types';

export class UserService {
  private logger = createLogger(this.config, 'UserService');

  constructor(private config: AppConfig) {}

  /**
   * Creates a new user
   * @param userData User data
   * @returns Service response with created user
   */
  async createUser(userData: CreateUserRequest): Promise<ServiceResponse<User>> {
    try {
      this.logger.info('Creating new user', { email: userData.email });

      // Validate input data
      this.validateCreateUserRequest(userData);

      // Generate user ID (in a real app, this would come from a database)
      const userId = this.generateUserId();
      const now = new Date().toISOString();

      const user: User = {
        id: userId,
        name: userData.name,
        email: userData.email,
        age: userData.age,
        createdAt: now,
        updatedAt: now,
      };

      // In a real application, you would save to a database here
      this.logger.info('User created successfully', { userId: user.id });

      return {
        success: true,
        data: user,
      };
    } catch (error) {
      this.logger.error('Failed to create user', { error: error instanceof Error ? error.message : 'Unknown error' });
      
      if (error instanceof ValidationError) {
        return {
          success: false,
          error: error.toAppError(),
        };
      }

      return {
        success: false,
        error: new InternalServerError('Failed to create user').toAppError(),
      };
    }
  }

  /**
   * Gets a user by ID
   * @param userId User ID
   * @returns Service response with user data
   */
  async getUserById(userId: string): Promise<ServiceResponse<User>> {
    try {
      this.logger.info('Getting user by ID', { userId });

      if (!userId || userId.trim() === '') {
        throw new ValidationError('User ID is required');
      }

      // In a real application, you would fetch from a database here
      // For demo purposes, we'll simulate a user not found scenario
      if (userId === 'not-found') {
        throw new NotFoundError('User not found', { userId });
      }

      // Simulate a found user
      const user: User = {
        id: userId,
        name: 'John Doe',
        email: 'john.doe@example.com',
        age: 30,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
      };

      this.logger.info('User retrieved successfully', { userId });

      return {
        success: true,
        data: user,
      };
    } catch (error) {
      this.logger.error('Failed to get user', { 
        userId, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });

      if (error instanceof ValidationError || error instanceof NotFoundError) {
        return {
          success: false,
          error: error.toAppError(),
        };
      }

      return {
        success: false,
        error: new InternalServerError('Failed to get user').toAppError(),
      };
    }
  }

  /**
   * Updates a user
   * @param userId User ID
   * @param updateData Update data
   * @returns Service response with updated user
   */
  async updateUser(userId: string, updateData: UpdateUserRequest): Promise<ServiceResponse<User>> {
    try {
      this.logger.info('Updating user', { userId });

      if (!userId || userId.trim() === '') {
        throw new ValidationError('User ID is required');
      }

      // Validate update data
      this.validateUpdateUserRequest(updateData);

      // In a real application, you would update in a database here
      // For demo purposes, we'll simulate a user not found scenario
      if (userId === 'not-found') {
        throw new NotFoundError('User not found', { userId });
      }

      // Simulate an updated user
      const user: User = {
        id: userId,
        name: updateData.name || 'John Doe',
        email: updateData.email || 'john.doe@example.com',
        age: updateData.age || 30,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString(),
      };

      this.logger.info('User updated successfully', { userId });

      return {
        success: true,
        data: user,
      };
    } catch (error) {
      this.logger.error('Failed to update user', { 
        userId, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });

      if (error instanceof ValidationError || error instanceof NotFoundError) {
        return {
          success: false,
          error: error.toAppError(),
        };
      }

      return {
        success: false,
        error: new InternalServerError('Failed to update user').toAppError(),
      };
    }
  }

  /**
   * Deletes a user
   * @param userId User ID
   * @returns Service response
   */
  async deleteUser(userId: string): Promise<ServiceResponse<null>> {
    try {
      this.logger.info('Deleting user', { userId });

      if (!userId || userId.trim() === '') {
        throw new ValidationError('User ID is required');
      }

      // In a real application, you would delete from a database here
      // For demo purposes, we'll simulate a user not found scenario
      if (userId === 'not-found') {
        throw new NotFoundError('User not found', { userId });
      }

      this.logger.info('User deleted successfully', { userId });

      return {
        success: true,
        data: null,
      };
    } catch (error) {
      this.logger.error('Failed to delete user', { 
        userId, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });

      if (error instanceof ValidationError || error instanceof NotFoundError) {
        return {
          success: false,
          error: error.toAppError(),
        };
      }

      return {
        success: false,
        error: new InternalServerError('Failed to delete user').toAppError(),
      };
    }
  }

  /**
   * Validates create user request
   * @param userData User data to validate
   */
  private validateCreateUserRequest(userData: CreateUserRequest): void {
    if (!userData.name || userData.name.trim() === '') {
      throw new ValidationError('Name is required');
    }

    if (!userData.email || userData.email.trim() === '') {
      throw new ValidationError('Email is required');
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userData.email)) {
      throw new ValidationError('Invalid email format');
    }

    if (userData.age !== undefined && (userData.age < 0 || userData.age > 150)) {
      throw new ValidationError('Age must be between 0 and 150');
    }
  }

  /**
   * Validates update user request
   * @param updateData Update data to validate
   */
  private validateUpdateUserRequest(updateData: UpdateUserRequest): void {
    if (updateData.name !== undefined && updateData.name.trim() === '') {
      throw new ValidationError('Name cannot be empty');
    }

    if (updateData.email !== undefined) {
      if (updateData.email.trim() === '') {
        throw new ValidationError('Email cannot be empty');
      }

      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(updateData.email)) {
        throw new ValidationError('Invalid email format');
      }
    }

    if (updateData.age !== undefined && (updateData.age < 0 || updateData.age > 150)) {
      throw new ValidationError('Age must be between 0 and 150');
    }
  }

  /**
   * Generates a unique user ID
   * @returns Generated user ID
   */
  private generateUserId(): string {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
