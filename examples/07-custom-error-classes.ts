/**
 * 示例 7: 自定义错误类
 * 
 * 展示如何手动扩展 UnError 创建带有自定义属性的错误类
 * 
 * 运行方式: npx tsx examples/08-custom-error-classes.ts
 */

import { UnError } from '../src/index.js';
import type { SerializedError } from '../src/index.js';

console.log('=== 示例 7: 自定义错误类 ===\n');

// ============================================
// 1. ValidationError - 表单验证错误
// ============================================
console.log('1. ValidationError - 表单验证错误\n');

class ValidationError extends UnError {
  public readonly field: string;

  constructor(field: string, message?: string, cause?: Error | UnError, captureStackTrace?: boolean) {
    super(message, cause, captureStackTrace);
    this.name = 'ValidationError';
    this.field = field;
  }

  toJSON(): SerializedError & { field: string } {
    const json = super.toJSON();
    return {
      ...json,
      field: this.field
    };
  }
}

// 使用 ValidationError
const emailError = new ValidationError('email', 'Invalid email format');
console.log('错误名称:', emailError.name);
console.log('错误消息:', emailError.message);
console.log('验证字段:', emailError.field);
console.log('instanceof ValidationError:', emailError instanceof ValidationError);
console.log('instanceof UnError:', emailError instanceof UnError);

// 序列化
const serialized = emailError.toJSON();
console.log('\n序列化结果:');
console.log(JSON.stringify(serialized, null, 2));
console.log();

// ============================================
// 2. DatabaseError - 数据库错误
// ============================================
console.log('2. DatabaseError - 数据库错误\n');

class DatabaseError extends UnError {
  public readonly query: string;
  public readonly code: number;

  constructor(query: string, code: number, message?: string, cause?: Error | UnError) {
    super(message, cause);
    this.name = 'DatabaseError';
    this.query = query;
    this.code = code;
  }

  toJSON(): SerializedError & { query: string; code: number } {
    const json = super.toJSON();
    return {
      ...json,
      query: this.query,
      code: this.code
    };
  }
}

// 使用 DatabaseError
const dbError = new DatabaseError(
  'INSERT INTO users (email) VALUES (?)',
  1062,
  'Duplicate entry for email'
);

console.log('错误名称:', dbError.name);
console.log('错误消息:', dbError.message);
console.log('SQL 查询:', dbError.query);
console.log('错误代码:', dbError.code);

// 序列化
console.log('\n序列化结果:');
console.log(JSON.stringify(dbError.toJSON(), null, 2));
console.log();

// ============================================
// 3. HttpError - HTTP 请求错误
// ============================================
console.log('3. HttpError - HTTP 请求错误\n');

class HttpError extends UnError {
  public readonly statusCode: number;
  public readonly url: string;
  public readonly method: string;

  constructor(statusCode: number, url: string, method: string, message?: string, cause?: Error | UnError) {
    super(message || `HTTP ${statusCode} error`, cause);
    this.name = 'HttpError';
    this.statusCode = statusCode;
    this.url = url;
    this.method = method;
  }

  toJSON(): SerializedError & { statusCode: number; url: string; method: string } {
    const json = super.toJSON();
    return {
      ...json,
      statusCode: this.statusCode,
      url: this.url,
      method: this.method
    };
  }
}

// 使用 HttpError
const httpError = new HttpError(404, '/api/users/123', 'GET', 'User not found');
console.log('错误名称:', httpError.name);
console.log('状态码:', httpError.statusCode);
console.log('URL:', httpError.url);
console.log('方法:', httpError.method);
console.log('消息:', httpError.message);
console.log();

// ============================================
// 4. 错误链中使用自定义错误
// ============================================
console.log('4. 错误链中使用自定义错误\n');

// 模拟一个复杂的错误场景
const networkError = new Error('Connection timeout');
const dbError2 = new DatabaseError('SELECT * FROM users WHERE id = ?', 1054, 'Unknown column', networkError);
const httpError2 = new HttpError(503, '/api/users/456', 'GET', 'Service unavailable', dbError2);
const apiError = new UnError('API request failed', httpError2);

// 获取错误链
const chain = apiError.getErrorChain();
console.log(`错误链深度: ${chain.length}\n`);

// 遍历错误链
chain.forEach((err, index) => {
  console.log(`[${index}] ${err.name}: ${err.message}`);
  
  // 显示自定义属性
  if (err instanceof HttpError) {
    console.log(`    → HTTP ${err.statusCode} ${err.method} ${err.url}`);
  } else if (err instanceof DatabaseError) {
    console.log(`    → Code ${err.code}: ${err.query}`);
  }
});

// 格式化错误链
console.log('\n格式化的错误链:');
console.log(apiError.formatChain({ includeStack: false }));
console.log();

// ============================================
// 5. 实际应用场景 - 用户注册
// ============================================
console.log('5. 实际应用场景 - 用户注册\n');

async function validateEmail(email: string): Promise<void> {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new ValidationError('email', 'Invalid email format');
  }
}

async function checkEmailExists(email: string): Promise<boolean> {
  // 模拟数据库查询
  try {
    // throw new Error('Database connection failed');
    return false; // 邮箱不存在
  } catch (err) {
    throw new DatabaseError(
      'SELECT COUNT(*) FROM users WHERE email = ?',
      2006,
      'Database connection failed',
      err as Error
    );
  }
}

async function registerUser(email: string, password: string): Promise<void> {
  try {
    // 验证邮箱格式
    await validateEmail(email);
    
    // 检查邮箱是否已存在
    const exists = await checkEmailExists(email);
    if (exists) {
      throw new ValidationError('email', 'Email already registered');
    }
    
    // 模拟注册成功
    console.log(`✓ 用户注册成功: ${email}`);
  } catch (err) {
    throw new UnError('User registration failed', err as Error);
  }
}

// 测试注册功能
(async () => {
  // 测试成功的注册
  try {
    await registerUser('user@example.com', 'password123');
  } catch (err) {
    console.error('注册失败:', err);
  }

  console.log();

  // 测试失败的注册（邮箱格式错误）
  try {
    await registerUser('invalid-email', 'password123');
  } catch (err) {
    if (UnError.isUnError(err)) {
      console.log('✗ 注册失败\n');
      console.log(err.formatChain({ includeStack: false }));
      
      // 检查是否是验证错误
      const chain = err.getErrorChain();
      const validationError = chain.find(e => e instanceof ValidationError) as ValidationError | undefined;
      if (validationError) {
        console.log(`\n验证失败的字段: ${validationError.field}`);
      }
    }
  }
})();

console.log('\n' + '='.repeat(60) + '\n');

// ============================================
// 6. 实际应用场景 - API 调用
// ============================================
console.log('6. 实际应用场景 - API 调用\n');

async function fetchUserData(userId: string): Promise<any> {
  const url = `https://api.example.com/users/${userId}`;
  
  try {
    // 模拟网络请求
    if (userId === '404') {
      throw new HttpError(404, url, 'GET', 'User not found');
    }
    if (userId === '500') {
      throw new HttpError(500, url, 'GET', 'Internal server error');
    }
    
    return { id: userId, name: 'John Doe' };
  } catch (err) {
    throw new UnError(`Failed to fetch user ${userId}`, err as Error);
  }
}

// 测试 API 调用
(async () => {
  // 测试成功的请求
  try {
    const user = await fetchUserData('123');
    console.log('✓ 获取用户成功:', user.name);
  } catch (err) {
    console.error('获取用户失败:', err);
  }

  console.log();

  // 测试失败的请求
  try {
    await fetchUserData('404');
  } catch (err) {
    if (UnError.isUnError(err)) {
      console.log('✗ 获取用户失败\n');
      
      const chain = err.getErrorChain();
      const httpError = chain.find(e => e instanceof HttpError) as HttpError | undefined;
      
      if (httpError) {
        console.log(`HTTP 错误详情:`);
        console.log(`  状态码: ${httpError.statusCode}`);
        console.log(`  URL: ${httpError.url}`);
        console.log(`  方法: ${httpError.method}`);
        console.log(`  消息: ${httpError.message}`);
      }
    }
  }
})();

console.log('\n' + '='.repeat(60) + '\n');

// ============================================
// 7. 序列化和传输
// ============================================
console.log('7. 序列化和传输\n');

// 创建一个复杂的错误
const complexError = new HttpError(
  503,
  '/api/orders',
  'POST',
  'Service unavailable',
  new DatabaseError(
    'INSERT INTO orders VALUES (?)',
    1205,
    'Lock wait timeout',
    new Error('Deadlock detected')
  )
);

// 序列化
const json = JSON.stringify(complexError.toJSON(), null, 2);
console.log('序列化的错误:');
console.log(json);

console.log('\n传输大小:', new Blob([json]).size, 'bytes');

// 注意：反序列化会丢失自定义属性的类型信息
// 因为 UnError.fromJSON 只能创建 UnError 实例
const restored = UnError.fromJSON(JSON.parse(json));
console.log('\n反序列化后的错误:');
console.log('类型:', restored.name);
console.log('消息:', restored.message);
console.log('错误链深度:', restored.getErrorChain().length);

console.log('\n' + '='.repeat(60) + '\n');

// ============================================
// 8. 最佳实践总结
// ============================================
console.log('8. 最佳实践总结\n');

console.log('创建自定义错误类的步骤:');
console.log('1. 继承 UnError 类');
console.log('2. 定义自定义属性（使用 readonly）');
console.log('3. 在构造函数中调用 super()');
console.log('4. 设置 this.name');
console.log('5. 重写 toJSON() 方法以序列化自定义属性');
console.log();

console.log('使用场景:');
console.log('✓ ValidationError - 表单验证、输入检查');
console.log('✓ DatabaseError - 数据库操作、SQL 错误');
console.log('✓ HttpError - API 请求、网络错误');
console.log('✓ NetworkError - 网络连接、超时错误');
console.log('✓ AuthError - 认证、授权错误');
console.log('✓ BusinessError - 业务逻辑错误');
console.log();

console.log('优势:');
console.log('✓ 类型安全 - TypeScript 完整支持');
console.log('✓ 可序列化 - 可以通过网络传输');
console.log('✓ 错误链 - 保留完整的错误上下文');
console.log('✓ 格式化 - 人类可读的错误描述');
console.log('✓ 可扩展 - 添加任意自定义属性');
console.log();

console.log('='.repeat(60));
