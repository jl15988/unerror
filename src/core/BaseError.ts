import type {FormatOptions, SerializedError, StackFrame} from './types';
import {UnErrorSerializeUtil} from "../utils/UnErrorSerializeUtil";
import {UnErrorStackUtil} from "../utils/UnErrorStackUtil";

/**
 * UnError
 *
 * The core class of the UnError library, extends the standard Error class and provides a unified error handling mechanism.
 *
 * @extends Error
 *
 * @example
 * ```typescript
 * // Basic Usage
 * const error = new UnError(User not found');
 *
 * // Error chain
 * try {
 *   // Some operations...
 * } catch (err) {
 *   throw new UnError('Failed to fetch user', err);
 * }
 * ```
 */
export class UnError extends Error {

  /**
   * Causal error, used to build error chains
   */
  public readonly cause?: Error | UnError;

  /**
   * Timestamp when the error was created (milliseconds)
   */
  public readonly timestamp: number;

  /**
   * Create a UnError instance
   *
   * @param message - Error message
   * @param cause - Causal error, used to build error chains
   * @param captureStackTrace - Controls whether to capture stack trace (default is true)
   *
   * @example
   * ```typescript
   * const error1 = new UnError('User not found');
   * const error1 = new UnError('User not found', originalError);
   * const error1 = new UnError('User not found', originalError, true);
   * ```
   */
  constructor(message?: string, cause?: Error | UnError, captureStackTrace?: boolean) {
    super(message);
    // 设置错误名称
    this.name = 'UnError';
    // 设置因果错误（如果提供）
    if (cause !== undefined) {
      this.cause = cause;
    }
    // 设置时间戳
    this.timestamp = Date.now();

    // 捕获堆栈跟踪
    if (captureStackTrace !== false) {
      // 在 Node.js 中使用 Error.captureStackTrace
      if (typeof Error.captureStackTrace === 'function') {
        Error.captureStackTrace(this, this.constructor);
      } else {
        // 在浏览器中，堆栈已经由 super() 调用自动捕获
        // 但我们可以确保它存在
        if (!this.stack) {
          this.stack = new Error(message).stack;
        }
      }
    }
  }

  /**
   * Serialize the error object to a JSON-compatible plain object
   *
   * Converts the error object to a format that can be serialized via JSON.stringify.
   * Contains all information about the error, including the error chain.
   *
   * @returns Serialized error object
   *
   * @example
   * ```typescript
   * const error = new UnError('User not found');
   *
   * const serialized = error.toJSON();
   * const json = JSON.stringify(serialized);
   * ```
   */
  toJSON(): SerializedError {
    const serialized: SerializedError = {
      name: this.name,
      message: this.message,
      timestamp: this.timestamp
    };

    // 添加堆栈跟踪（如果存在）
    if (this.stack !== undefined) {
      serialized.stack = this.stack;
    }

    // 递归序列化因果错误（如果存在）
    if (this.cause !== undefined) {
      serialized.cause = UnErrorSerializeUtil.serializeCause(this.cause);
    }

    return serialized;
  }

  /**
   * Get the complete error chain
   *
   * Returns an array of all errors from the current error to the root cause.
   *
   * @returns Error chain array, the first element is the current error, the last is the root cause
   *
   * @example
   * ```typescript
   * const chain = error.getErrorChain();
   * console.log(`Error chain depth: ${chain.length}`);
   * chain.forEach((err, index) => {
   *   console.log(`${index}: ${err.message}`);
   * });
   * ```
   */
  getErrorChain(): Array<Error | UnError> {
    const chain: Array<Error | UnError> = [this];
    let current: Error | UnError | undefined = this.cause;

    while (current !== undefined) {
      chain.push(current);

      // 获取下一个 cause
      if ('cause' in current && current.cause !== undefined) {
        current = current.cause as Error | UnError;
      } else {
        break;
      }
    }

    return chain;
  }

  /**
   * Format error output
   *
   * Generates a human-readable error description string.
   *
   * @param options - Formatting options
   * @returns Formatted error string
   *
   * @example
   * ```typescript
   * const formatted = error.format({
   *   includeStack: true,
   *   indent: 2
   * });
   * console.log(formatted);
   *
   * // With stack cleaning
   * const cleanFormatted = error.format({
   *   includeStack: true,
   *   cleanStack: {
   *     removeNodeInternals: true
   *   }
   * });
   * ```
   */
  format(options?: FormatOptions): string {
    const opts = {
      includeStack: options?.includeStack ?? true,
      includeCause: options?.includeCause ?? true,
      indent: options?.indent ?? 2,
      colors: options?.colors ?? false,
      cleanStack: options?.cleanStack
    };

    const lines: string[] = [];
    const indentStr = ' '.repeat(opts.indent);

    // 错误标题
    lines.push(`${this.name}: ${this.message}`);

    // 堆栈跟踪
    if (opts.includeStack && this.stack !== undefined) {
      lines.push(`${indentStr}Stack:`);

      // 清理堆栈（如果配置了清理选项）
      let stack = this.stack;
      if (opts.cleanStack) {
        stack = UnErrorStackUtil.cleanStackTrace(stack, opts.cleanStack) ?? stack;
      }

      const stackLines = stack.split('\n').slice(1); // 跳过第一行（错误消息）
      stackLines.forEach(line => {
        lines.push(`${indentStr}${indentStr}${line.trim()}`);
      });
    }

    // 因果错误
    if (opts.includeCause && this.cause !== undefined) {
      lines.push(`${indentStr}Caused by:`);
      const causeStr = this.cause instanceof UnError
        ? this.cause.format(options)
        : `${this.cause.name}: ${this.cause.message}`;

      causeStr.split('\n').forEach(line => {
        lines.push(`${indentStr}${indentStr}${line}`);
      });
    }

    return lines.join('\n');
  }

  /**
   * Create a UnError instance from serialized data
   *
   * Static method for deserializing error objects.
   *
   * @param data - Serialized error data
   * @returns UnError instance
   * @throws {UnError} If the data format is invalid
   *
   * @example
   * ```typescript
   * const json = '{"name":"UnError","message":"User not found",...}';
   * const data = JSON.parse(json);
   * const error = UnError.fromJSON(data);
   * ```
   */
  static fromJSON(data: SerializedError): UnError {
    // 验证必需字段
    if (!data.message) {
      throw new UnError('Invalid serialized error: missing required fields (message, code)');
    }

    // 递归反序列化因果错误
    let cause: UnError | undefined;
    if (data.cause !== undefined) {
      cause = UnError.fromJSON(data.cause);
    }

    // 创建错误实例，不重新捕获堆栈
    const error = new UnError(data.message, cause, false);

    // 恢复堆栈跟踪
    if (data.stack !== undefined) {
      error.stack = data.stack;
    }

    // 恢复时间戳
    if (data.timestamp !== undefined) {
      (error as any).timestamp = data.timestamp;
    }

    // 恢复名称
    if (data.name !== undefined) {
      error.name = data.name;
    }

    return error;
  }

  /**
   * Check if a value is a UnError instance
   *
   * @param error - The value to check
   * @returns Whether it is a UnError instance
   *
   * @example
   * ```typescript
   * if (UnError.isUnError(error)) {
   *   console.log(error.code);
   * }
   * ```
   */
  static isUnError(error: unknown): error is UnError {
    return error instanceof UnError;
  }

  /**
   * Set the causal error
   *
   * Creates a new error instance containing the specified causal error.
   *
   * @param cause - Causal error
   * @returns New UnError instance
   *
   * @example
   * ```typescript
   * const error = new UnError('Failed to fetch data')
   *   .withCause(originalError);
   * ```
   */
  withCause(cause: Error | UnError): UnError {
    return new UnError(this.message, cause);
  }

  /**
   * Clone the error instance
   *
   * @returns New UnError instance
   *
   * @example
   * ```typescript
   * const error1 = new UnError('Something failed');
   * const error2 = error1.clone();
   * ```
   */
  clone(): UnError {
    return new UnError(this.message, this.cause);
  }

  /**
   * Format the error chain
   *
   * Generates a formatted string containing the complete error chain.
   *
   * @param options - Formatting options
   * @returns Formatted error chain string
   *
   * @example
   * ```typescript
   * const formatted = error.formatChain({
   *   includeStack: false
   * });
   * console.log(formatted);
   *
   * // With stack cleaning
   * const cleanFormatted = error.formatChain({
   *   includeStack: true,
   *   cleanStack: {
   *     removeNodeInternals: true,
   *     removeNodeModules: true
   *   }
   * });
   * ```
   */
  formatChain(options?: FormatOptions): string {
    const opts = {
      includeStack: options?.includeStack ?? true,
      includeCause: options?.includeCause ?? true,
      indent: options?.indent ?? 2,
      colors: options?.colors ?? false,
      cleanStack: options?.cleanStack
    };

    const lines: string[] = [];
    let current: Error | UnError | undefined = this;
    let depth = 0;

    while (current !== undefined) {
      const prefix = depth === 0 ? '' : `${'  '.repeat(depth)}↳ `;
      const indentStr = '  '.repeat(depth);

      if (current instanceof UnError) {
        const formatted = current.format({...opts, includeCause: false});
        const formattedLines = formatted.split('\n');
        formattedLines.forEach((line, index) => {
          if (index === 0) {
            lines.push(`${prefix}${line}`);
          } else {
            lines.push(`${indentStr}  ${line}`);
          }
        });
      } else {
        lines.push(`${prefix}${current.name}: ${current.message}`);
        if (opts.includeStack && current.stack !== undefined) {
          // 清理堆栈（如果配置了清理选项）
          let stack = current.stack;
          if (opts.cleanStack) {
            stack = UnErrorStackUtil.cleanStackTrace(stack, opts.cleanStack) ?? stack;
          }

          const stackLines = stack.split('\n').slice(1);
          stackLines.forEach(line => {
            lines.push(`${indentStr}    ${line.trim()}`);
          });
        }
      }

      // 移动到下一个错误
      if ('cause' in current && current.cause !== undefined) {
        current = current.cause as Error | UnError;
        depth++;
      } else {
        break;
      }
    }

    return lines.join('\n');
  }

  /**
   * Parse the stack trace
   *
   * Parses the current error's stack trace into a structured array of stack frames.
   *
   * @returns Stack frame array
   *
   * @example
   * ```typescript
   * const frames = error.parseStack();
   * frames.forEach(frame => {
   *   console.log(`${frame.functionName} at ${frame.fileName}:${frame.lineNumber}`);
   * });
   * ```
   */
  parseStack(): StackFrame[] {
    return UnErrorStackUtil.parseStackFromString(this.stack);
  }

  /**
   * Print the error stack to console
   *
   * Quickly prints the formatted error chain to the console for debugging purposes.
   *
   * @param options - Formatting options
   * @returns The error instance itself (for chaining)
   *
   * @example
   * ```typescript
   * const error = new UnError('Operation failed', cause);
   * error.print(); // Prints formatted error chain to console
   *
   * // With custom options
   * error.print({ includeStack: false });
   *
   * // Chaining
   * throw new UnError('Failed').print();
   * ```
   */
  print(options?: FormatOptions): this {
    console.error(this.formatChain(options));
    return this;
  }

}
