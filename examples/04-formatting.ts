/**
 * 示例 4: 格式化输出
 * 
 * 运行方式: npx tsx examples/04-formatting.ts
 */

import { UnError } from '../src/index.js';

console.log('=== 示例 4: 格式化输出 ===\n');

// 1. 基本格式化
console.log('1. 基本格式化:');
const error1 = new UnError('User not found');
console.log(error1.format());
console.log();

// 2. 不包含堆栈
console.log('2. 不包含堆栈:');
console.log(error1.format({ includeStack: false }));
console.log();

// 3. 自定义缩进
console.log('3. 自定义缩进（4 个空格）:');
console.log(error1.format({ indent: 4 }));
console.log();

// 4. 格式化带因果错误
console.log('4. 格式化带因果错误:');
const cause = new Error('Database connection failed');
const error2 = new UnError('Query execution failed', cause);
console.log(error2.format());
console.log();

// 5. 不包含因果错误
console.log('5. 不包含因果错误:');
console.log(error2.format({ includeCause: false }));
console.log();

// 6. 格式化错误链
console.log('6. 格式化错误链:');
const error3 = new Error('Network timeout');
const error2b = new UnError('API request failed', error3);
const error1b = new UnError('User service error', error2b);
console.log(error1b.formatChain());
console.log();

// 7. 格式化错误链（不包含堆栈）
console.log('7. 格式化错误链（不包含堆栈）:');
console.log(error1b.formatChain({ includeStack: false }));
console.log();

// 8. 复杂的错误链
console.log('8. 复杂的错误链（4 层）:');
const level4 = new Error('File not found');
const level3 = new UnError('Failed to read config', level4);
const level2 = new UnError('Initialization failed', level3);
const level1 = new UnError('Application startup failed', level2);
console.log(level1.formatChain({ includeStack: false }));
console.log();

// 9. 清理堆栈 - 移除 Node.js 内部模块
console.log('9. 清理堆栈 - 移除 Node.js 内部模块:');
const errorWithStack = new UnError('Operation failed');
console.log(errorWithStack.format({
  includeStack: true,
  cleanStack: {
    removeNodeInternals: true
  }
}));
console.log();

// 10. 清理堆栈 - 移除 node_modules
console.log('10. 清理堆栈 - 移除 node_modules:');
console.log(errorWithStack.format({
  includeStack: true,
  cleanStack: {
    removeNodeInternals: true,
    removeNodeModules: true
  }
}));
console.log();

// 11. 清理堆栈 - 移除匿名函数
console.log('11. 清理堆栈 - 移除匿名函数:');
console.log(errorWithStack.format({
  includeStack: true,
  cleanStack: {
    removeNodeInternals: true,
    removeAnonymous: true
  }
}));
console.log();

// 12. 格式化错误链并清理堆栈
console.log('12. 格式化错误链并清理堆栈:');
const cleanError3 = new Error('Database error');
const cleanError2 = new UnError('Query failed', cleanError3);
const cleanError1 = new UnError('Service error', cleanError2);
console.log(cleanError1.formatChain({
  includeStack: true,
  cleanStack: {
    removeNodeInternals: true,
    removeNodeModules: true
  }
}));
console.log();

// 13. 组合所有清理选项
console.log('13. 组合所有清理选项:');
console.log(cleanError1.formatChain({
  includeStack: true,
  cleanStack: {
    removeNodeInternals: true,
    removeNodeModules: true,
    removeAnonymous: true
  }
}));
console.log();

console.log('=== 示例完成 ===');
