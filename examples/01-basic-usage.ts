/**
 * 示例 1: 基本用法
 * 
 * 运行方式: npx tsx examples/01-basic-usage.ts
 */

import { UnError } from '../src/index.js';

console.log('=== 示例 1: 基本用法 ===\n');

// 1. 创建简单错误
console.log('1. 创建简单错误:');
const error1 = new UnError('User not found');
console.log('Message:', error1.message);
console.log('Name:', error1.name);
console.log('Timestamp:', new Date(error1.timestamp).toISOString());
console.log('Has stack:', !!error1.stack);
console.log();

// 2. 带因果错误
console.log('2. 带因果错误:');
const originalError = new Error('Database connection timeout');
const error2 = new UnError('Failed to fetch user', originalError);
console.log('Message:', error2.message);
console.log('Has cause:', !!error2.cause);
console.log('Cause message:', error2.cause?.message);
console.log();

// 3. 禁用堆栈捕获
console.log('3. 禁用堆栈捕获:');
const error3 = new UnError('Error without stack', undefined, false);
console.log('Message:', error3.message);
console.log('Has stack:', !!error3.stack);
console.log();

// 4. 类型检查
console.log('4. 类型检查:');
console.log('error1 is UnError:', UnError.isUnError(error1));
console.log('originalError is UnError:', UnError.isUnError(originalError));
console.log('null is UnError:', UnError.isUnError(null));
console.log();
