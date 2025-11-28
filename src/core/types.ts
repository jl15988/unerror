/**
 * 序列化后的错误对象
 *
 * 表示错误对象序列化为 JSON 后的结构。
 * 包含所有必要的错误信息，可以通过网络传输或存储到文件。
 *
 * @property name - 错误类名称
 * @property message - 错误消息
 * @property code - 错误代码，用于唯一标识错误类型
 * @property stack - 可选的堆栈跟踪信息
 * @property metadata - 可选的元数据对象
 * @property cause - 可选的因果错误（递归结构）
 * @property timestamp - 错误创建时的时间戳（毫秒）
 *
 * @example
 * ```typescript
 * const serialized: SerializedError = {
 *   name: 'UnError',
 *   message: 'User not found',
 *   code: 'USER_NOT_FOUND',
 *   stack: 'Error: User not found\n    at ...',
 *   metadata: { userId: '12345' },
 *   timestamp: 1234567890
 * };
 * ```
 */
export interface SerializedError {
  name: string;
  message: string;
  stack?: string;
  cause?: SerializedError;
  timestamp: number;
}

/**
 * 格式化选项
 *
 * 用于控制错误格式化输出的选项。
 *
 * @property includeStack - 是否包含堆栈跟踪（默认为 true）
 * @property includeCause - 是否包含因果错误（默认为 true）
 * @property indent - 缩进空格数（默认为 2）
 * @property colors - 是否使用颜色（默认为 false）
 *
 * @example
 * ```typescript
 * const options: FormatOptions = {
 *   includeStack: true,
 *   includeCause: true,
 *   indent: 2,
 *   colors: false
 * };
 * ```
 */
export interface FormatOptions {
  includeStack?: boolean;
  includeCause?: boolean;
  indent?: number;
  colors?: boolean;
}

/**
 * 堆栈帧信息
 */
export interface StackFrame {
  functionName?: string;
  fileName?: string;
  lineNumber?: number;
  columnNumber?: number;
  raw: string;
}