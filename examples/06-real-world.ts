/**
 * 示例 6: 真实场景应用
 * 
 * 运行方式: npx tsx examples/06-real-world.ts
 */

import { UnError } from '../src/index.js';

console.log('=== 示例 6: 真实场景应用 ===\n');

// 场景 1: API 错误处理
console.log('场景 1: API 错误处理\n');

class ApiClient {
  async fetchUser(userId: string): Promise<any> {
    try {
      // 模拟网络请求
      if (userId === 'invalid') {
        throw new Error('Network timeout');
      }
      if (userId === '404') {
        throw new Error('User not found');
      }
      return { id: userId, name: 'John Doe' };
    } catch (err) {
      throw new UnError(
        `Failed to fetch user ${userId}`,
        err as Error
      );
    }
  }
}

const client = new ApiClient();

// 成功的请求
try {
  const user = await client.fetchUser('123');
  console.log('✓ 成功获取用户:', user.name);
} catch (err) {
  console.error('✗ 错误:', err);
}

// 失败的请求
try {
  await client.fetchUser('invalid');
} catch (err) {
  if (UnError.isUnError(err)) {
    console.log('\n✗ 捕获到 UnError:');
    console.log(err.formatChain({ includeStack: false }));
  }
}

console.log('\n' + '='.repeat(50) + '\n');

// 场景 2: 日志记录
console.log('场景 2: 日志记录\n');

class Logger {
  error(error: Error | UnError): void {
    if (UnError.isUnError(error)) {
      // 记录结构化日志
      const logEntry = {
        timestamp: new Date(error.timestamp).toISOString(),
        message: error.message,
        chain: error.getErrorChain().map(e => e.message),
        serialized: error.toJSON()
      };
      console.log('日志条目:');
      console.log(JSON.stringify(logEntry, null, 2));
    } else {
      console.log('标准错误:', error.message);
    }
  }
}

const logger = new Logger();

const dbError = new Error('Connection pool exhausted');
const serviceError = new UnError('Database operation failed', dbError);
const apiError = new UnError('API endpoint error', serviceError);

logger.error(apiError);

console.log('\n' + '='.repeat(50) + '\n');

// 场景 3: 错误分析
console.log('场景 3: 错误分析\n');

function analyzeError(error: Error | UnError): void {
  console.log('错误分析报告:');
  console.log('-'.repeat(40));
  
  if (!UnError.isUnError(error)) {
    console.log('类型: 标准 Error');
    console.log('消息:', error.message);
    return;
  }
  
  console.log('类型: UnError');
  console.log('消息:', error.message);
  console.log('时间:', new Date(error.timestamp).toISOString());
  
  const chain = error.getErrorChain();
  console.log('错误链深度:', chain.length);
  
  if (chain.length > 1) {
    console.log('\n错误链:');
    chain.forEach((err, index) => {
      const indent = '  '.repeat(index);
      console.log(`${indent}${index + 1}. ${err.message}`);
    });
  }
  
  const frames = error.parseStack();
  if (frames.length > 0) {
    console.log('\n堆栈信息:');
    const topFrame = frames[0]!;
    if (topFrame.fileName) {
      console.log(`  发生位置: ${topFrame.fileName}:${topFrame.lineNumber}`);
    }
    if (topFrame.functionName) {
      console.log(`  函数名: ${topFrame.functionName}`);
    }
  }
}

const analysisError = new UnError('Payment processing failed', 
  new UnError('Card validation failed',
    new Error('Invalid card number')
  )
);

analyzeError(analysisError);

console.log('\n' + '='.repeat(50) + '\n');

// 场景 4: 错误传递（微服务）
console.log('场景 4: 错误传递（微服务）\n');

// 服务 A
function serviceA() {
  const error = new UnError('Service A: Database query failed');
  return JSON.stringify(error.toJSON());
}

// 服务 B 接收并包装
function serviceB(errorJson: string) {
  const receivedError = UnError.fromJSON(JSON.parse(errorJson));
  const wrappedError = new UnError('Service B: Failed to process request', receivedError);
  return JSON.stringify(wrappedError.toJSON());
}

// 服务 C 接收并包装
function serviceC(errorJson: string) {
  const receivedError = UnError.fromJSON(JSON.parse(errorJson));
  const wrappedError = new UnError('Service C: API gateway error', receivedError);
  return wrappedError;
}

const errorFromA = serviceA();
console.log('Service A 发送错误 ✓');

const errorFromB = serviceB(errorFromA);
console.log('Service B 接收并包装错误 ✓');

const finalError = serviceC(errorFromB);
console.log('Service C 接收并包装错误 ✓');

console.log('\n最终错误链:');
console.log(finalError.formatChain({ includeStack: false }));

console.log('\n错误链深度:', finalError.getErrorChain().length);
