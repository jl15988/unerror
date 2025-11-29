/**
 * 示例 8: 打印错误栈
 * 
 * 运行方式: npx tsx examples/08-print-method.ts
 */

import { UnError } from '../src/index.js';

console.log('=== 示例 8: 打印错误栈 ===\n');

// 1. 基本打印
console.log('1. 基本打印:');
const error1 = new UnError('User not found');
console.error(error1)
error1.print();
console.log();

// 2. 打印错误链
console.log('2. 打印错误链:');
const dbError = new Error('Connection timeout');
const serviceError = new UnError('Database query failed', dbError);
const apiError = new UnError('API request failed', serviceError);
apiError.print();
console.log();

// 3. 自定义格式选项 - 不包含堆栈
console.log('3. 自定义格式选项 - 不包含堆栈:');
const error3 = new UnError('Operation failed', new Error('Internal error'));
error3.print({ includeStack: false });
console.log();

// 4. 自定义缩进
console.log('4. 自定义缩进:');
const error4 = new UnError('Failed to process', new UnError('Validation error'));
error4.print({ indent: 4 });
console.log();

// 5. 链式调用
console.log('5. 链式调用示例:');
try {
  throw new UnError('Something went wrong').print();
} catch (err) {
  console.log('Error caught after printing');
}
console.log();

// 6. 在调试中使用
console.log('6. 在调试中使用:');
function fetchData() {
  try {
    // 模拟错误
    throw new Error('Network error');
  } catch (err) {
    // 快速打印错误进行调试
    return new UnError('Failed to fetch data', err as Error).print();
  }
}

const debugError = fetchData();
console.log('Error returned:', debugError.message);
console.log();

// 7. 复杂错误链
console.log('7. 复杂错误链:');
const level3 = new Error('File not found');
const level2 = new UnError('Failed to read config', level3);
const level1 = new UnError('Application initialization failed', level2);
level1.print({ includeStack: true, indent: 2 });
console.log();

// 8. 直接通过 console 方法打印
console.log('8. 直接通过 console 方法打印:');
const consoleError = new UnError('Direct console print', new Error('Original error'));
console.log('使用 console.log:');
console.log(consoleError);
console.log('\n使用 console.error:');
console.error(consoleError);
console.log('\n使用 console.dir 查看对象结构:');
console.dir(consoleError, { depth: 2 });
console.log();

console.log('=== 示例完成 ===');
