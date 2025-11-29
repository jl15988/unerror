import {UnError} from './BaseError';

/**
 * 创建自定义错误类的工厂函数
 *
 * 生成一个继承自 UnError 的新错误类，具有指定的名称。
 * 自定义错误类保留所有 UnError 的功能，同时可以添加额外的属性和方法。
 *
 * @param name - 自定义错误类的名称
 * @returns 新的错误类构造函数
 *
 * @example
 * ```typescript
 * // 创建自定义错误类
 * const DatabaseError = createErrorClass('DatabaseError');
 *
 * // 使用自定义错误类
 * const error = new DatabaseError('Connection failed');
 *
 * console.log(error.name); // 'DatabaseError'
 * console.log(error instanceof UnError); // true
 * console.log(error instanceof DatabaseError); // true
 * ```
 *
 * @example
 * ```typescript
 * // 手动扩展 UnError 以添加自定义属性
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
 * // 使用自定义错误类
 * const error = new ValidationError(email, 'Invalid email format');
 * console.log(error.field); // 'email'
 *
 * // 序列化包含自定义属性
 * const serialized = error.toJSON();
 * console.log(serialized.field); // 'email'
 * ```
 */
export function createErrorClass(name: string): typeof UnError {
  /**
   * 动态创建的自定义错误类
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
 * 便捷函数：创建错误实例
 *
 * @param message - 错误消息
 * @param cause - 因果错误，用于构建错误链
 * @param captureStackTrace - 控制是否捕获堆栈跟踪（默认为 true）
 * @returns UnError 实例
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
 * 最简洁的错误创建函数
 *
 * 这是 createError 的别名，提供更短的函数名。
 *
 * @deprecated
 * @param message - 错误消息
 * @param cause - 因果错误，用于构建错误链
 * @param captureStackTrace - 控制是否捕获堆栈跟踪（默认为 true）
 * @returns UnError 实例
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
 * 最简洁的错误创建函数
 *
 * 这是 createError 的别名，提供更短的函数名。
 *
 * @param message - 错误消息
 * @param cause - 因果错误，用于构建错误链
 * @param captureStackTrace - 控制是否捕获堆栈跟踪（默认为 true）
 * @returns UnError 实例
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
