import {UnError} from './BaseError';

/**
 * Factory function for creating custom error classes
 *
 * Generates a new error class that inherits from UnError with the specified name.
 * Custom error classes retain all UnError functionality while allowing additional properties and methods.
 *
 * @param name - Name of the custom error class
 * @returns New error class constructor
 *
 * @example
 * ```typescript
 * // Create custom error class
 * const DatabaseError = createErrorClass('DatabaseError');
 *
 * // Use custom error class
 * const error = new DatabaseError('Connection failed');
 *
 * console.log(error.name); // 'DatabaseError'
 * console.log(error instanceof UnError); // true
 * console.log(error instanceof DatabaseError); // true
 * ```
 *
 * @example
 * ```typescript
 * // Manually extend UnError to add custom properties
 * class ValidationError extends UnError {
 *   public readonly field: string;
 *
 *   constructor(field: string, message?: string, cause?: Error | UnError, captureStackTrace?: boolean) {
 *     super(message, cause, captureStackTrace);
 *     this.name = 'ValidationError';
 *     this.field = field;
 *   }
 *
 *   toJSON(): SerializedError & {field: string} {
 *     const json = super.toJSON();
 *     return {
 *       ...json,
 *       field: this.field
 *     };
 *   }
 * }
 *
 * // Use custom error class
 * const error = new ValidationError(email, 'Invalid email format');
 * console.log(error.field); // 'email'
 *
 * // Serialization includes custom properties
 * const serialized = error.toJSON();
 * console.log(serialized.field); // 'email'
 * ```
 */
export function createErrorClass(name: string): typeof UnError {
  /**
   * Dynamically created custom error class
   */
  class CustomError extends UnError {
    constructor(message?: string, cause?: Error | UnError, captureStackTrace?: boolean) {
      super(message, cause, captureStackTrace);
      this.name = name;
    }
  }

  // 设置类名（用于调试）
  Object.defineProperty(CustomError, 'name', {
    value: name,
    writable: false,
    enumerable: false,
    configurable: true
  });

  return CustomError;
}

/**
 * Convenience function: create error instance
 *
 * @param message - Error message
 * @param cause - Causal error, used to build error chains
 * @param captureStackTrace - Controls whether to capture stack trace (default is true)
 * @returns UnError instance
 *
 * @example
 * ```typescript
 * const error1 = new UnError('User not found');
 * const error1 = new UnError('User not found', originalError);
 * const error1 = new UnError('User not found', originalError, true);
 * ```
 */
export function createError(message?: string, cause?: Error | UnError, captureStackTrace?: boolean): UnError {
  return new UnError(message, cause, captureStackTrace);
}

/**
 * Most concise error creation function
 *
 * This is an alias for createError, providing a shorter function name.
 *
 * @deprecated
 * @param message - Error message
 * @param cause - Causal error, used to build error chains
 * @param captureStackTrace - Controls whether to capture stack trace (default is true)
 * @returns UnError instance
 *
 * @example
 * ```typescript
 * import { error } from 'unerror';
 *
 * throw error('User not found');
 *
 * throw error('Request failed', originalError);
 * ```
 */
export function error(message?: string, cause?: Error | UnError, captureStackTrace?: boolean): UnError {
  return createError(message, cause, captureStackTrace);
}

/**
 * Most concise error creation function
 *
 * This is an alias for createError, providing a shorter function name.
 *
 * @param message - Error message
 * @param cause - Causal error, used to build error chains
 * @param captureStackTrace - Controls whether to capture stack trace (default is true)
 * @returns UnError instance
 *
 * @example
 * ```typescript
 * import { unerror } from 'unerror';
 *
 * throw unerror('User not found');
 *
 * throw unerror('Request failed', originalError);
 * ```
 */
export function unerror(message?: string, cause?: Error | UnError, captureStackTrace?: boolean): UnError {
  return createError(message, cause, captureStackTrace);
}
