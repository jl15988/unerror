/**
 * 示例 2: 错误链
 * 
 * 运行方式: npx tsx examples/02-error-chain.ts
 */

import { UnError } from '../src/index.js';

console.log('=== 示例 2: 错误链 ===\n');

// 构建多层错误链
console.log('1. 构建多层错误链:');
const dbError = new Error('Connection refused');
const queryError = new UnError('Query execution failed', dbError);
const serviceError = new UnError('User service error', queryError);
const apiError = new UnError('API request failed', serviceError);

console.log('顶层错误:', apiError.message);
console.log();

// 获取错误链
console.log('2. 获取错误链:');
const chain = apiError.getErrorChain();
console.log('错误链深度:', chain.length);
console.log();

console.log('3. 遍历错误链:');
chain.forEach((err, index) => {
  const type = UnError.isUnError(err) ? 'UnError' : 'Error';
  console.log(`  [${index}] ${type}: ${err.message}`);
});
console.log();

// 使用 withCause 添加因果错误
console.log('4. 使用 withCause 添加因果错误:');
const error1 = new UnError('Operation failed');
const error2 = error1.withCause(new Error('Network timeout'));
console.log('原始错误有 cause:', !!error1.cause);
console.log('新错误有 cause:', !!error2.cause);
console.log('新错误的 cause:', error2.cause?.message);
console.log();

// 克隆错误
console.log('5. 克隆错误:');
const original = new UnError('Original error', dbError);
const cloned = original.clone();
console.log('原始错误:', original.message);
console.log('克隆错误:', cloned.message);
console.log('是同一个对象:', original === cloned);
console.log('cause 相同:', original.cause === cloned.cause);
console.log();
