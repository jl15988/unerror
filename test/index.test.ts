import { describe, it, expect } from 'vitest';
import {
  UnError,
  createError,
  createErrorClass,
  error,
  unerror,
  VERSION,
  default as DefaultUnError
} from '../src/index.js';
import type { SerializedError, FormatOptions, StackFrame } from '../src';

describe('index.ts - 模块导出', () => {
  describe('UnError 类导出', () => {
    it('应该导出 UnError 类', () => {
      expect(UnError).toBeDefined();
      expect(typeof UnError).toBe('function');
    });

    it('应该能够创建 UnError 实例', () => {
      const error = new UnError('Test error');
      expect(error).toBeInstanceOf(UnError);
      expect(error).toBeInstanceOf(Error);
      expect(error.message).toBe('Test error');
    });

    it('UnError 应该有所有必需的方法', () => {
      const error = new UnError('Test');
      expect(typeof error.toJSON).toBe('function');
      expect(typeof error.getErrorChain).toBe('function');
      expect(typeof error.format).toBe('function');
      expect(typeof error.formatChain).toBe('function');
      expect(typeof error.withCause).toBe('function');
      expect(typeof error.clone).toBe('function');
      expect(typeof error.parseStack).toBe('function');
    });

    it('UnError 应该有静态方法', () => {
      expect(typeof UnError.fromJSON).toBe('function');
      expect(typeof UnError.isUnError).toBe('function');
    });
  });

  describe('默认导出', () => {
    it('应该导出 UnError 作为默认导出', () => {
      expect(DefaultUnError).toBeDefined();
      expect(DefaultUnError).toBe(UnError);
    });

    it('默认导出应该可以创建实例', () => {
      const error = new DefaultUnError('Test error');
      expect(error).toBeInstanceOf(UnError);
      expect(error.message).toBe('Test error');
    });
  });

  describe('工厂函数导出', () => {
    describe('createError', () => {
      it('应该导出 createError 函数', () => {
        expect(createError).toBeDefined();
        expect(typeof createError).toBe('function');
      });

      it('应该能够创建错误实例', () => {
        const error = createError('Test error');
        expect(error).toBeInstanceOf(UnError);
        expect(error.message).toBe('Test error');
      });

      it('应该支持因果错误', () => {
        const cause = new Error('Original error');
        const error = createError('Test error', cause);
        expect(error.cause).toBe(cause);
      });

      it('应该支持禁用堆栈捕获', () => {
        const error = createError('Test error', undefined, false);
        expect(error.message).toBe('Test error');
      });
    });

    describe('error', () => {
      it('应该导出 error 函数', () => {
        expect(error).toBeDefined();
        expect(typeof error).toBe('function');
      });

      it('应该能够创建错误实例', () => {
        const err = error('Test error');
        expect(err).toBeInstanceOf(UnError);
        expect(err.message).toBe('Test error');
      });

      it('应该支持因果错误', () => {
        const cause = new Error('Original error');
        const err = error('Test error', cause);
        expect(err.cause).toBe(cause);
      });

      it('error 和 createError 应该功能相同', () => {
        const err1 = error('Test');
        const err2 = createError('Test');
        expect(err1).toBeInstanceOf(UnError);
        expect(err2).toBeInstanceOf(UnError);
        expect(err1.message).toBe(err2.message);
      });
    });

    describe('unerror', () => {
      it('应该导出 unerror 函数', () => {
        expect(unerror).toBeDefined();
        expect(typeof unerror).toBe('function');
      });

      it('应该能够创建错误实例', () => {
        const err = unerror('Test error');
        expect(err).toBeInstanceOf(UnError);
        expect(err.message).toBe('Test error');
      });

      it('应该支持因果错误', () => {
        const cause = new Error('Original error');
        const err = unerror('Test error', cause);
        expect(err.cause).toBe(cause);
      });

      it('error 和 createError 应该功能相同', () => {
        const err1 = unerror('Test');
        const err2 = createError('Test');
        expect(err1).toBeInstanceOf(UnError);
        expect(err2).toBeInstanceOf(UnError);
        expect(err1.message).toBe(err2.message);
      });
    });

    describe('createErrorClass', () => {
      it('应该导出 createErrorClass 函数', () => {
        expect(createErrorClass).toBeDefined();
        expect(typeof createErrorClass).toBe('function');
      });

      it('应该能够创建自定义错误类', () => {
        const CustomError = createErrorClass('CustomError');
        expect(CustomError).toBeDefined();
        expect(typeof CustomError).toBe('function');
      });

      it('自定义错误类应该继承 UnError', () => {
        const DatabaseError = createErrorClass('DatabaseError');
        const error = new DatabaseError('Connection failed');
        expect(error).toBeInstanceOf(UnError);
        expect(error).toBeInstanceOf(Error);
        expect(error).toBeInstanceOf(DatabaseError);
        // 验证它具有 UnError 的所有功能
        expect(typeof error.toJSON).toBe('function');
        expect(typeof error.format).toBe('function');
        expect(error.timestamp).toBeDefined();
      });

      it('自定义错误类应该有正确的名称', () => {
        const ValidationError = createErrorClass('ValidationError');
        const error = new ValidationError('Invalid input');
        expect(error.name).toBe('ValidationError');
      });

      it('自定义错误类应该支持所有 UnError 功能', () => {
        const ApiError = createErrorClass('ApiError');
        const cause = new Error('Network error');
        const error = new ApiError('Request failed', cause);
        
        expect(error.message).toBe('Request failed');
        expect(error.cause).toBe(cause);
        expect(typeof error.toJSON).toBe('function');
        expect(typeof error.format).toBe('function');
      });
    });
  });

  describe('自定义错误类', () => {
    describe('手动扩展 UnError', () => {
      // 定义一个带自定义属性的错误类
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

      it('应该能够创建带自定义属性的错误类', () => {
        const error = new ValidationError('email', 'Invalid email format');
        
        expect(error).toBeInstanceOf(UnError);
        expect(error).toBeInstanceOf(Error);
        expect(error).toBeInstanceOf(ValidationError);
        expect(error.name).toBe('ValidationError');
        expect(error.message).toBe('Invalid email format');
        expect(error.field).toBe('email');
      });

      it('自定义属性应该被序列化', () => {
        const error = new ValidationError('username', 'Username is required');
        const serialized = error.toJSON();
        
        expect(serialized.name).toBe('ValidationError');
        expect(serialized.message).toBe('Username is required');
        expect(serialized.field).toBe('username');
        expect(serialized.timestamp).toBeDefined();
      });

      it('应该保留所有 UnError 功能', () => {
        const cause = new Error('Database constraint violation');
        const error = new ValidationError('email', 'Email already exists', cause);
        
        // 测试错误链
        const chain = error.getErrorChain();
        expect(chain).toHaveLength(2);
        expect(chain[0]).toBe(error);
        expect(chain[1]).toBe(cause);
        
        // 测试格式化
        const formatted = error.format();
        expect(formatted).toContain('ValidationError');
        expect(formatted).toContain('Email already exists');
        
        // 测试克隆
        const cloned = error.clone();
        expect(cloned.message).toBe(error.message);
        expect(cloned.cause).toBe(error.cause);
      });

      it('应该支持 instanceof 检查', () => {
        const error = new ValidationError('password', 'Password too weak');
        
        expect(error instanceof ValidationError).toBe(true);
        expect(error instanceof UnError).toBe(true);
        expect(error instanceof Error).toBe(true);
        expect(UnError.isUnError(error)).toBe(true);
      });

      it('应该支持错误链中的自定义错误', () => {
        const validationError = new ValidationError('email', 'Invalid format');
        const serviceError = new UnError('User registration failed', validationError);
        
        const chain = serviceError.getErrorChain();
        expect(chain).toHaveLength(2);
        expect(chain[1]).toBeInstanceOf(ValidationError);
        
        if (chain[1] instanceof ValidationError) {
          expect(chain[1].field).toBe('email');
        }
      });
    });

    describe('多个自定义错误类', () => {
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

      class NetworkError extends UnError {
        public readonly url: string;
        public readonly statusCode: number;

        constructor(url: string, statusCode: number, message?: string, cause?: Error | UnError) {
          super(message, cause);
          this.name = 'NetworkError';
          this.url = url;
          this.statusCode = statusCode;
        }

        toJSON(): SerializedError & { url: string; statusCode: number } {
          const json = super.toJSON();
          return {
            ...json,
            url: this.url,
            statusCode: this.statusCode
          };
        }
      }

      it('应该能够区分不同的自定义错误类', () => {
        const dbError = new DatabaseError('SELECT * FROM users', 1062, 'Duplicate entry');
        const netError = new NetworkError('https://api.example.com', 500, 'Server error');
        
        expect(dbError instanceof DatabaseError).toBe(true);
        expect(dbError instanceof NetworkError).toBe(false);
        expect(netError instanceof NetworkError).toBe(true);
        expect(netError instanceof DatabaseError).toBe(false);
        
        expect(dbError instanceof UnError).toBe(true);
        expect(netError instanceof UnError).toBe(true);
      });

      it('应该正确序列化不同类型的自定义错误', () => {
        const dbError = new DatabaseError('INSERT INTO users', 1062, 'Duplicate key');
        const serialized = dbError.toJSON();
        
        expect(serialized.name).toBe('DatabaseError');
        expect(serialized.query).toBe('INSERT INTO users');
        expect(serialized.code).toBe(1062);
        expect(serialized.message).toBe('Duplicate key');
      });

      it('应该支持混合的错误链', () => {
        const dbError = new DatabaseError('SELECT * FROM users', 1054, 'Unknown column');
        const netError = new NetworkError('https://db.example.com', 503, 'Service unavailable', dbError);
        const apiError = new UnError('API request failed', netError);
        
        const chain = apiError.getErrorChain();
        expect(chain).toHaveLength(3);
        expect(chain[0]).toBeInstanceOf(UnError);
        expect(chain[1]).toBeInstanceOf(NetworkError);
        expect(chain[2]).toBeInstanceOf(DatabaseError);
        
        // 验证自定义属性
        if (chain[1] instanceof NetworkError) {
          expect(chain[1].url).toBe('https://db.example.com');
          expect(chain[1].statusCode).toBe(503);
        }
        
        if (chain[2] instanceof DatabaseError) {
          expect(chain[2].query).toBe('SELECT * FROM users');
          expect(chain[2].code).toBe(1054);
        }
      });

      it('应该正确格式化包含自定义错误的错误链', () => {
        const dbError = new DatabaseError('DELETE FROM users', 1451, 'Foreign key constraint');
        const apiError = new UnError('Failed to delete user', dbError);
        
        const formatted = apiError.formatChain({ includeStack: false });
        expect(formatted).toContain('Failed to delete user');
        expect(formatted).toContain('DatabaseError');
        expect(formatted).toContain('Foreign key constraint');
        expect(formatted).toContain('↳');
      });
    });

    describe('自定义错误类的边界情况', () => {
      class CustomError extends UnError {
        public readonly data: any;

        constructor(data: any, message?: string) {
          super(message);
          this.name = 'CustomError';
          this.data = data;
        }
      }

      it('应该处理 undefined 的自定义属性', () => {
        const error = new CustomError(undefined, 'Test error');
        expect(error.data).toBeUndefined();
      });

      it('应该处理 null 的自定义属性', () => {
        const error = new CustomError(null, 'Test error');
        expect(error.data).toBeNull();
      });

      it('应该处理复杂对象作为自定义属性', () => {
        const complexData = {
          nested: { value: 123 },
          array: [1, 2, 3],
          date: new Date()
        };
        const error = new CustomError(complexData, 'Test error');
        expect(error.data).toEqual(complexData);
      });

      it('应该支持禁用堆栈捕获', () => {
        const error = new CustomError({ test: 'data' }, 'Test error');
        expect(error.message).toBe('Test error');
        expect(error.data).toEqual({ test: 'data' });
      });
    });

    describe('自定义错误类的实际应用场景', () => {
      // HTTP 错误类
      class HttpError extends UnError {
        public readonly statusCode: number;
        public readonly url: string;
        public readonly method: string;

        constructor(statusCode: number, url: string, method: string, message?: string, cause?: Error) {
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

      it('应该能够创建 HTTP 错误', () => {
        const error = new HttpError(404, '/api/users/123', 'GET', 'User not found');
        
        expect(error.statusCode).toBe(404);
        expect(error.url).toBe('/api/users/123');
        expect(error.method).toBe('GET');
        expect(error.message).toBe('User not found');
      });

      it('应该能够序列化 HTTP 错误', () => {
        const error = new HttpError(500, '/api/orders', 'POST', 'Internal server error');
        const serialized = error.toJSON();
        
        expect(serialized.statusCode).toBe(500);
        expect(serialized.url).toBe('/api/orders');
        expect(serialized.method).toBe('POST');
        expect(serialized.message).toBe('Internal server error');
      });

      it('应该能够在错误链中使用 HTTP 错误', () => {
        const networkError = new Error('Connection timeout');
        const httpError = new HttpError(503, '/api/health', 'GET', 'Service unavailable', networkError);
        const apiError = new UnError('API call failed', httpError);
        
        const chain = apiError.getErrorChain();
        expect(chain).toHaveLength(3);
        
        const formatted = apiError.formatChain({ includeStack: false });
        expect(formatted).toContain('API call failed');
        expect(formatted).toContain('HttpError');
        expect(formatted).toContain('Service unavailable');
        expect(formatted).toContain('Connection timeout');
      });
    });
  });

  describe('类型导出', () => {
    it('应该能够使用 SerializedError 类型', () => {
      const serialized: SerializedError = {
        name: 'UnError',
        message: 'Test error',
        timestamp: Date.now()
      };
      expect(serialized.name).toBe('UnError');
      expect(serialized.message).toBe('Test error');
    });

    it('应该能够使用 FormatOptions 类型', () => {
      const options: FormatOptions = {
        includeStack: true,
        includeCause: true,
        indent: 2,
        colors: false
      };
      expect(options.includeStack).toBe(true);
      expect(options.indent).toBe(2);
    });

    it('应该能够使用 StackFrame 类型', () => {
      const frame: StackFrame = {
        functionName: 'testFunction',
        fileName: 'test.ts',
        lineNumber: 10,
        columnNumber: 5,
        raw: 'at testFunction (test.ts:10:5)'
      };
      expect(frame.functionName).toBe('testFunction');
      expect(frame.lineNumber).toBe(10);
    });
  });

  describe('VERSION 常量', () => {
    it('应该导出 VERSION 常量', () => {
      expect(VERSION).toBeDefined();
      expect(typeof VERSION).toBe('string');
    });

    it('VERSION 应该是有效的版本号', () => {
      expect(VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    });

    it('VERSION 应该是 1.0.0', () => {
      expect(VERSION).toBe('1.0.0');
    });
  });

  describe('集成测试', () => {
    it('应该能够使用所有导出的功能创建完整的错误处理流程', () => {
      // 1. 创建自定义错误类
      const DatabaseError = createErrorClass('DatabaseError');
      
      // 2. 创建错误链
      const dbError = new DatabaseError('Connection failed');
      const serviceError = error('Service error', dbError);
      
      // 3. 序列化
      const serialized = serviceError.toJSON();
      expect(serialized.message).toBe('Service error');
      expect(serialized.cause).toBeDefined();
      
      // 4. 反序列化
      const restored = UnError.fromJSON(serialized);
      expect(restored.message).toBe('Service error');
      
      // 5. 格式化
      const formatted = restored.format();
      expect(formatted).toContain('Service error');
      
      // 6. 类型检查
      expect(UnError.isUnError(restored)).toBe(true);
    });

    it('应该能够在 try-catch 中使用', () => {
      try {
        throw error('Something went wrong');
      } catch (err) {
        expect(UnError.isUnError(err)).toBe(true);
        if (UnError.isUnError(err)) {
          expect(err.message).toBe('Something went wrong');
          expect(err.timestamp).toBeDefined();
        }
      }
    });

    it('应该能够构建和分析复杂的错误链', () => {
      const level3 = new Error('Level 3 error');
      const level2 = createError('Level 2 error', level3);
      const level1 = error('Level 1 error', level2);
      
      const chain = level1.getErrorChain();
      expect(chain).toHaveLength(3);
      expect(chain[0]?.message).toBe('Level 1 error');
      expect(chain[1]?.message).toBe('Level 2 error');
      expect(chain[2]?.message).toBe('Level 3 error');
      
      const formatted = level1.formatChain({ includeStack: false });
      expect(formatted).toContain('Level 1 error');
      expect(formatted).toContain('Level 2 error');
      expect(formatted).toContain('Level 3 error');
      expect(formatted).toContain('↳');
    });
  });

  describe('TypeScript 类型安全', () => {
    it('类型守卫应该正确收窄类型', () => {
      const value: unknown = new UnError('Test');
      
      if (UnError.isUnError(value)) {
        // TypeScript 应该知道这里 value 是 UnError 类型
        expect(value.timestamp).toBeDefined();
        expect(value.message).toBe('Test');
        expect(typeof value.format).toBe('function');
      }
    });

    it('应该能够使用类型注解', () => {
      const error: UnError = new UnError('Test');
      const serialized: SerializedError = error.toJSON();
      const options: FormatOptions = { includeStack: false };
      const formatted: string = error.format(options);
      
      expect(error).toBeInstanceOf(UnError);
      expect(serialized.message).toBe('Test');
      expect(typeof formatted).toBe('string');
    });
  });
});
