// 核心类导出
export {UnError} from './core/BaseError';

// 工厂函数导出
export {createError, createErrorClass, error, unerror} from './core/Factory';

// 类型导出
export type {SerializedError, FormatOptions, StackFrame} from './core/types.js';

// 库版本号
export const VERSION = '1.0.0';

// 默认导出：UnError 类
export {UnError as default} from './core/BaseError';
