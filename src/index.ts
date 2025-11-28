/**
 * unerror - 统一错误处理库
 *
 * 为 JavaScript 和 TypeScript 项目提供统一的错误处理机制。
 * 支持错误链追踪、序列化、格式化输出等功能。
 *
 * @packageDocumentation
 *
 * @example
 * 基本用法
 * ```typescript
 * import { UnError } from 'unerror';
 *
 * // 创建错误
 * const error = new UnError('User not found');
 *
 * // 带因果错误
 * try {
 *   // 某些操作
 * } catch (err) {
 *   throw new UnError('Failed to fetch user', err);
 * }
 * ```
 *
 * @example
 * 序列化和反序列化
 * ```typescript
 * // 序列化
 * const json = JSON.stringify(error.toJSON());
 *
 * // 反序列化
 * const restored = UnError.fromJSON(JSON.parse(json));
 * ```
 *
 * @example
 * 格式化输出
 * ```typescript
 * // 格式化单个错误
 * console.log(error.format());
 *
 * // 格式化错误链
 * console.log(error.formatChain());
 * ```
 *
 * @example
 * 错误链操作
 * ```typescript
 * // 获取错误链
 * const chain = error.getErrorChain();
 *
 * // 添加因果错误
 * const wrapped = error.withCause(originalError);
 *
 * // 克隆错误
 * const cloned = error.clone();
 * ```
 *
 * @example
 * 堆栈跟踪处理
 * ```typescript
 * // 解析堆栈
 * const frames = error.parseStack();
 * frames.forEach(frame => {
 *   console.log(`${frame.functionName} at ${frame.fileName}:${frame.lineNumber}`);
 * });
 * ```
 */

// 核心类导出
export {UnError} from './core/base-error.js';

// 工厂函数导出
export {createError, createErrorClass, error} from './core/factory.js';

// 类型导出
export type {SerializedError, FormatOptions, StackFrame} from './core/types.js';

/**
 * 库版本号
 */
export const VERSION = '1.0.0';

/**
 * 默认导出：UnError 类
 */
export {UnError as default} from './core/base-error.js';
