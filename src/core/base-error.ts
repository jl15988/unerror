import type {FormatOptions, SerializedError, StackFrame} from './types.js';

/**
 * UnError - 统一错误处理类
 *
 * 这是 unerror 库的核心类，提供了统一的错误处理机制。
 * 继承自标准 Error 类，添加了错误代码、元数据、错误链等功能。
 *
 * @extends Error
 *
 * @example
 * ```typescript
 * // 基本用法
 * const error = new UnError({
 *   message: 'User not found',
 *   code: 'USER_NOT_FOUND',
 *   metadata: { userId: '12345' }
 * });
 *
 * // 带错误链
 * try {
 *   // 某些操作
 * } catch (err) {
 *   throw new UnError({
 *     message: 'Failed to fetch user',
 *     code: 'FETCH_FAILED',
 *     cause: err
 *   });
 * }
 * ```
 */
export class UnError extends Error {

  /**
   * 因果错误，用于构建错误链
   */
  public readonly cause?: Error | UnError;

  /**
   * 错误创建时的时间戳（毫秒）
   */
  public readonly timestamp: number;

  /**
   * 创建 UnError 实例
   *
   * @param message - 错误消息
   * @param cause - 因果错误，用于构建错误链
   * @param captureStackTrace - 控制是否捕获堆栈跟踪（默认为 true）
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
   * 序列化错误对象为 JSON 兼容的普通对象
   *
   * 将错误对象转换为可以通过 JSON.stringify 序列化的格式。
   * 包含错误的所有信息，包括错误链。
   *
   * @returns 序列化后的错误对象
   *
   * @example
   * ```typescript
   * const error = new UnError({
   *   message: 'User not found',
   *   code: 'USER_NOT_FOUND'
   * });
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
      serialized.cause = this.serializeCause(this.cause);
    }

    return serialized;
  }

  /**
   * 序列化因果错误
   *
   * @param cause - 因果错误
   * @returns 序列化后的错误对象
   */
  private serializeCause(cause: Error | UnError): SerializedError {
    // 如果是 UnError 实例，使用其 toJSON 方法
    if (cause instanceof UnError) {
      return cause.toJSON();
    }

    // 否则手动构建序列化对象
    const serialized: SerializedError = {
      name: cause.name || 'Error',
      message: cause.message || '',
      timestamp: Date.now()
    };

    if (cause.stack !== undefined) {
      serialized.stack = cause.stack;
    }

    // 检查是否有 cause 属性（ES2022 Error cause）
    if ('cause' in cause && cause.cause !== undefined) {
      serialized.cause = this.serializeCause(cause.cause as Error);
    }

    return serialized;
  }

  /**
   * 获取完整的错误链
   *
   * 返回从当前错误到根本原因的所有错误的数组。
   *
   * @returns 错误链数组，第一个元素是当前错误，最后一个是根本原因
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
   * 格式化错误输出
   *
   * 生成人类可读的错误描述字符串。
   *
   * @param options - 格式化选项
   * @returns 格式化后的错误字符串
   *
   * @example
   * ```typescript
   * const formatted = error.format({
   *   includeStack: true,
   *   indent: 2
   * });
   * console.log(formatted);
   * ```
   */
  format(options?: FormatOptions): string {
    const opts = {
      includeStack: options?.includeStack ?? true,
      includeCause: options?.includeCause ?? true,
      indent: options?.indent ?? 2,
      colors: options?.colors ?? false
    };

    const lines: string[] = [];
    const indentStr = ' '.repeat(opts.indent);

    // 错误标题
    lines.push(`${this.name}: ${this.message}`);

    // 堆栈跟踪
    if (opts.includeStack && this.stack !== undefined) {
      lines.push(`${indentStr}Stack:`);
      const stackLines = this.stack.split('\n').slice(1); // 跳过第一行（错误消息）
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
   * 从序列化数据创建 UnError 实例
   *
   * 静态方法，用于反序列化错误对象。
   *
   * @param data - 序列化的错误数据
   * @returns UnError 实例
   * @throws {Error} 如果数据格式无效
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
      throw new Error('Invalid serialized error: missing required fields (message, code)');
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
   * 检查值是否为 UnError 实例
   *
   * 类型守卫函数，用于类型检查。
   *
   * @param error - 要检查的值
   * @returns 是否为 UnError 实例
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
   * 设置因果错误
   *
   * 创建一个新的错误实例，包含指定的因果错误。
   *
   * @param cause - 因果错误
   * @returns 新的 UnError 实例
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
   * 克隆错误实例
   *
   * 创建当前错误的副本。
   *
   * @returns 新的 UnError 实例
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
   * 格式化错误链
   *
   * 生成包含完整错误链的格式化字符串。
   *
   * @param options - 格式化选项
   * @returns 格式化后的错误链字符串
   *
   * @example
   * ```typescript
   * const formatted = error.formatChain({
   *   includeStack: false
   * });
   * console.log(formatted);
   * ```
   */
  formatChain(options?: FormatOptions): string {
    const opts = {
      includeStack: options?.includeStack ?? true,
      includeCause: options?.includeCause ?? true,
      indent: options?.indent ?? 2,
      colors: options?.colors ?? false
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
          const stackLines = current.stack.split('\n').slice(1);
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
   * 解析堆栈跟踪
   *
   * 将当前错误的堆栈跟踪解析为结构化的堆栈帧数组。
   *
   * @returns 堆栈帧数组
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
    return this.parseStackFromString(this.stack);
  }

  /**
   * 从字符串解析堆栈跟踪
   *
   * @param stack - 堆栈跟踪字符串
   * @returns 堆栈帧数组
   */
  private parseStackFromString(stack: string | undefined): StackFrame[] {
    if (!stack) {
      return [];
    }

    const lines = stack.split('\n');
    const frames: StackFrame[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i]?.trim();
      if (!line) continue;

      const frame = this.parseStackFrame(line);
      if (frame) {
        frames.push(frame);
      }
    }

    return frames;
  }

  /**
   * 解析单个堆栈帧
   *
   * @param line - 堆栈帧字符串
   * @returns 解析后的堆栈帧信息
   */
  private parseStackFrame(line: string): StackFrame | null {
    const nodeMatch = line.match(/at\s+(?:(.+?)\s+\()?(.+?):(\d+):(\d+)\)?/);
    if (nodeMatch) {
      return {
        functionName: nodeMatch[1]?.trim(),
        fileName: nodeMatch[2]?.trim(),
        lineNumber: parseInt(nodeMatch[3]!, 10),
        columnNumber: parseInt(nodeMatch[4]!, 10),
        raw: line
      };
    }

    return {
      raw: line
    };
  }
}
