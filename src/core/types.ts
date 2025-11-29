/**
 * Serialized error object
 *
 * Represents the structure of an error object after serialization to JSON.
 *
 * @property name - Error class name
 * @property message - Error message
 * @property stack - Optional stack trace information
 * @property cause - Optional causal error (recursive structure)
 * @property timestamp - Timestamp when the error was created (milliseconds)
 *
 * @example
 * ```typescript
 * const serialized: SerializedError = {
 *   name: 'UnError',
 *   message: 'User not found',
 *   stack: 'Error: User not found\n    at ...',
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
 * Formatting options
 *
 * Options for controlling error formatting output.
 *
 * @property includeStack - Whether to include stack trace (default is true)
 * @property includeCause - Whether to include causal error (default is true)
 * @property indent - Number of spaces for indentation (default is 2)
 * @property colors - Whether to use colors (default is false)
 * @property cleanStack - Options for cleaning stack traces (optional)
 *
 * @example
 * ```typescript
 * const options: FormatOptions = {
 *   includeStack: true,
 *   includeCause: true,
 *   indent: 2,
 *   colors: false,
 *   cleanStack: {
 *     removeNodeInternals: true,
 *     removeNodeModules: true
 *   }
 * };
 * ```
 */
export interface FormatOptions {
  includeStack?: boolean;
  includeCause?: boolean;
  indent?: number;
  colors?: boolean;
  cleanStack?: CleanStackOptions;
}

/**
 * Stack frame information
 *
 * @property functionName Function name
 * @property fileName File name
 * @property lineNumber Line number
 * @property columnNumber Column number
 * @property raw Raw error
 */
export interface StackFrame {
  functionName?: string;
  fileName?: string;
  lineNumber?: number;
  columnNumber?: number;
  raw: string;
}

/**
 * Stack trace cleaning options
 *
 * Options for controlling which stack frames to remove when cleaning stack traces.
 *
 * @property removeNodeInternals - Whether to remove Node.js internal modules (default is false)
 * @property removeNodeModules - Whether to remove node_modules frames (default is false)
 * @property removeAnonymous - Whether to remove anonymous function frames (default is false)
 *
 * @example
 * ```typescript
 * const options: CleanStackOptions = {
 *   removeNodeInternals: true,
 *   removeNodeModules: true,
 *   removeAnonymous: false
 * };
 * ```
 */
export interface CleanStackOptions {
  removeNodeInternals?: boolean;
  removeNodeModules?: boolean;
  removeAnonymous?: boolean;
}