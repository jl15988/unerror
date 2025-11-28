/**
 * 示例 3: 序列化和反序列化
 * 
 * 运行方式: npx tsx examples/03-serialization.ts
 */

import { UnError } from '../src/index.js';

console.log('=== 示例 3: 序列化和反序列化 ===\n');

// 1. 基本序列化
console.log('1. 基本序列化:');
const error1 = new UnError('User not found');
const serialized1 = error1.toJSON();
console.log('序列化结果:');
console.log(JSON.stringify(serialized1, null, 2));
console.log();

// 2. 带错误链的序列化
console.log('2. 带错误链的序列化:');
const cause = new Error('Database error');
const error2 = new UnError('Query failed', cause);
const serialized2 = error2.toJSON();
console.log('序列化结果（带 cause）:');
console.log(JSON.stringify(serialized2, null, 2));
console.log();

// 3. 反序列化
console.log('3. 反序列化:');
const json = JSON.stringify(error2.toJSON());
const restored = UnError.fromJSON(JSON.parse(json));
console.log('原始错误消息:', error2.message);
console.log('恢复错误消息:', restored.message);
console.log('原始时间戳:', error2.timestamp);
console.log('恢复时间戳:', restored.timestamp);
console.log('时间戳相同:', error2.timestamp === restored.timestamp);
console.log();

// 4. 完整的往返测试
console.log('4. 完整的往返测试（多层错误链）:');
const error3 = new Error('Level 3');
const error2b = new UnError('Level 2', error3);
const error1b = new UnError('Level 1', error2b);

const json2 = JSON.stringify(error1b.toJSON());
const restored2 = UnError.fromJSON(JSON.parse(json2));

console.log('原始错误链深度:', error1b.getErrorChain().length);
console.log('恢复错误链深度:', restored2.getErrorChain().length);

console.log('\n原始错误链:');
error1b.getErrorChain().forEach((err, i) => {
  console.log(`  [${i}] ${err.message}`);
});

console.log('\n恢复错误链:');
restored2.getErrorChain().forEach((err, i) => {
  console.log(`  [${i}] ${err.message}`);
});
console.log();

// 5. 模拟网络传输
console.log('5. 模拟网络传输场景:');
function sendToServer(error: UnError): string {
  return JSON.stringify(error.toJSON());
}

function receiveFromServer(json: string): UnError {
  return UnError.fromJSON(JSON.parse(json));
}

const clientError = new UnError('Client-side error');
const transmitted = sendToServer(clientError);
console.log('传输的 JSON 长度:', transmitted.length, 'bytes');

const serverError = receiveFromServer(transmitted);
console.log('服务器接收到的错误:', serverError.message);
console.log('类型正确:', UnError.isUnError(serverError));
console.log();
