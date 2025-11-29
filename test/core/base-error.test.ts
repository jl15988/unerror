import { describe, it, expect, vi } from 'vitest';
import { UnError } from '../../src';

describe('UnError', () => {
  describe('构造函数', () => {
    it('应该创建带有消息的错误', () => {
      const error = new UnError('Test error');

      expect(error.message).toBe('Test error');
      expect(error.name).toBe('UnError');
    });

    it('应该创建带有消息和因果错误的错误', () => {
      const cause = new Error('Original error');
      const error = new UnError('Test error', cause);

      expect(error.message).toBe('Test error');
      expect(error.cause).toBe(cause);
    });

    it('应该捕获堆栈跟踪', () => {
      const error = new UnError('Test error');

      expect(error.stack).toBeDefined();
      expect(typeof error.stack).toBe('string');
      expect(error.stack!.length).toBeGreaterThan(0);
    });

    it('应该设置时间戳', () => {
      const before = Date.now();
      const error = new UnError('Test error');
      const after = Date.now();

      expect(error.timestamp).toBeGreaterThanOrEqual(before);
      expect(error.timestamp).toBeLessThanOrEqual(after);
    });

    it('应该继承 Error 类', () => {
      const error = new UnError('Test error');

      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(UnError);
    });

    it('应该支持禁用堆栈捕获', () => {
      const error = new UnError('Test error', undefined, false);

      expect(error.message).toBe('Test error');
    });
  });

  describe('toJSON', () => {
    it('应该序列化基本错误', () => {
      const error = new UnError('Test error');
      const json = error.toJSON();

      expect(json.name).toBe('UnError');
      expect(json.message).toBe('Test error');
      expect(json.timestamp).toBe(error.timestamp);
    });

    it('应该递归序列化因果错误', () => {
      const cause = new UnError('Original error');
      const error = new UnError('Test error', cause);
      const json = error.toJSON();

      expect(json.cause).toBeDefined();
      expect(json.cause!.message).toBe('Original error');
    });

    it('应该序列化标准 Error 作为因果错误', () => {
      const cause = new Error('Original error');
      const error = new UnError('Test error', cause);
      const json = error.toJSON();

      expect(json.cause).toBeDefined();
      expect(json.cause!.message).toBe('Original error');
      expect(json.cause!.name).toBe('Error');
    });

    it('应该可以被 JSON.stringify 序列化', () => {
      const error = new UnError('Test error');
      expect(() => JSON.stringify(error.toJSON())).not.toThrow();
    });
  });

  describe('fromJSON', () => {
    it('应该从序列化数据创建错误', () => {
      const data = {
        name: 'UnError',
        message: 'Test error',
        timestamp: Date.now()
      };

      const error = UnError.fromJSON(data);

      expect(error.message).toBe('Test error');
      expect(error.timestamp).toBe(data.timestamp);
    });

    it('应该重建错误链', () => {
      const data = {
        name: 'UnError',
        message: 'Test error',
        timestamp: Date.now(),
        cause: {
          name: 'UnError',
          message: 'Original error',
          timestamp: Date.now()
        }
      };

      const error = UnError.fromJSON(data);

      expect(error.cause).toBeDefined();
      expect(error.cause).toBeInstanceOf(UnError);
      expect((error.cause as UnError).message).toBe('Original error');
    });

    it('应该在数据无效时抛出错误', () => {
      expect(() => UnError.fromJSON({} as any)).toThrow();
    });
  });

  describe('往返测试', () => {
    it('序列化后反序列化应该保持数据一致', () => {
      const original = new UnError('Test error');
      const json = original.toJSON();
      const restored = UnError.fromJSON(json);

      expect(restored.message).toBe(original.message);
      expect(restored.timestamp).toBe(original.timestamp);
    });

    it('带错误链的往返应该保持链结构', () => {
      const cause = new UnError('Original error');
      const original = new UnError('Test error', cause);
      const json = original.toJSON();
      const restored = UnError.fromJSON(json);

      expect(restored.cause).toBeDefined();
      expect((restored.cause as UnError).message).toBe(cause.message);
    });
  });

  describe('getErrorChain', () => {
    it('应该返回单个错误的链', () => {
      const error = new UnError('Test error');
      const chain = error.getErrorChain();

      expect(chain).toHaveLength(1);
      expect(chain[0]).toBe(error);
    });

    it('应该返回完整的错误链', () => {
      const error3 = new UnError('Error 3');
      const error2 = new UnError('Error 2', error3);
      const error1 = new UnError('Error 1', error2);
      const chain = error1.getErrorChain();

      expect(chain).toHaveLength(3);
      expect(chain[0]).toBe(error1);
      expect(chain[1]).toBe(error2);
      expect(chain[2]).toBe(error3);
    });

    it('应该处理混合的错误类型', () => {
      const error3 = new Error('Standard error');
      const error2 = new UnError('UnError 2', error3);
      const error1 = new UnError('UnError 1', error2);
      const chain = error1.getErrorChain();

      expect(chain).toHaveLength(3);
      expect(chain[2]).toBe(error3);
    });
  });

  describe('format', () => {
    it('应该格式化基本错误', () => {
      const error = new UnError('Test error');
      const formatted = error.format();

      expect(formatted).toContain('UnError: Test error');
    });

    it('应该包含堆栈跟踪', () => {
      const error = new UnError('Test error');
      const formatted = error.format({ includeStack: true });

      expect(formatted).toContain('Stack:');
    });

    it('应该包含因果错误', () => {
      const cause = new UnError('Original error');
      const error = new UnError('Test error', cause);
      const formatted = error.format({ includeCause: true });

      expect(formatted).toContain('Caused by:');
      expect(formatted).toContain('Original error');
    });

    it('应该支持自定义缩进', () => {
      const error = new UnError('Test error');
      const formatted = error.format({ indent: 4 });

      expect(formatted).toBeDefined();
    });
  });

  describe('formatChain', () => {
    it('应该格式化单个错误', () => {
      const error = new UnError('Test error');
      const formatted = error.formatChain();

      expect(formatted).toContain('UnError: Test error');
    });

    it('应该格式化完整的错误链', () => {
      const error3 = new UnError('Error 3');
      const error2 = new UnError('Error 2', error3);
      const error1 = new UnError('Error 1', error2);
      const formatted = error1.formatChain();

      expect(formatted).toContain('Error 1');
      expect(formatted).toContain('Error 2');
      expect(formatted).toContain('Error 3');
      expect(formatted).toContain('↳');
    });

    it('应该支持格式化选项', () => {
      const cause = new UnError('Original error');
      const error = new UnError('Test error', cause);
      const formatted = error.formatChain({ includeStack: false });

      expect(formatted).toBeDefined();
    });
  });

  describe('parseStack', () => {
    it('应该解析堆栈跟踪', () => {
      const error = new UnError('Test error');
      const frames = error.parseStack();

      expect(Array.isArray(frames)).toBe(true);
    });

    it('应该返回空数组如果没有堆栈', () => {
      const error = new UnError('Test error', undefined, false);
      error.stack = undefined;
      const frames = error.parseStack();

      expect(frames).toEqual([]);
    });
  });

  describe('isUnError', () => {
    it('应该识别 UnError 实例', () => {
      const error = new UnError('Test error');
      expect(UnError.isUnError(error)).toBe(true);
    });

    it('应该拒绝非 UnError 实例', () => {
      expect(UnError.isUnError(new Error('test'))).toBe(false);
      expect(UnError.isUnError(null)).toBe(false);
      expect(UnError.isUnError(undefined)).toBe(false);
      expect(UnError.isUnError({})).toBe(false);
    });
  });

  describe('withCause', () => {
    it('应该创建带有新因果错误的实例', () => {
      const error = new UnError('Test error');
      const cause = new Error('Original error');
      const newError = error.withCause(cause);

      expect(newError.message).toBe('Test error');
      expect(newError.cause).toBe(cause);
      expect(newError).not.toBe(error);
    });
  });

  describe('clone', () => {
    it('应该克隆错误实例', () => {
      const error = new UnError('Test error');
      const cloned = error.clone();

      expect(cloned.message).toBe(error.message);
      expect(cloned).not.toBe(error);
    });

    it('应该克隆带因果错误的实例', () => {
      const cause = new Error('Original error');
      const error = new UnError('Test error', cause);
      const cloned = error.clone();

      expect(cloned.cause).toBe(cause);
    });
  });

  describe('print', () => {
    it('应该打印错误到控制台', () => {
      const error = new UnError('Test error');
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      error.print();

      expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
      expect(consoleErrorSpy).toHaveBeenCalledWith(expect.stringContaining('Test error'));

      consoleErrorSpy.mockRestore();
    });

    it('应该支持通过 console.log 直接打印', () => {
      const error = new UnError('Test error');
      const consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      console.log(error);

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      expect(consoleLogSpy).toHaveBeenCalledWith(error);

      consoleLogSpy.mockRestore();
    });

    it('应该支持通过 console.error 直接打印', () => {
      const error = new UnError('Test error');
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      console.error(error);

      expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
      expect(consoleErrorSpy).toHaveBeenCalledWith(error);

      consoleErrorSpy.mockRestore();
    });

    it('应该返回错误实例本身以支持链式调用', () => {
      const error = new UnError('Test error');
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      const result = error.print();

      expect(result).toBe(error);

      consoleErrorSpy.mockRestore();
    });

    it('应该打印完整的错误链', () => {
      const cause = new UnError('Original error');
      const error = new UnError('Test error', cause);
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      error.print();

      expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
      const output = consoleErrorSpy.mock.calls[0]![0];
      expect(output).toContain('Test error');
      expect(output).toContain('Original error');

      consoleErrorSpy.mockRestore();
    });

    it('应该支持自定义格式选项', () => {
      const error = new UnError('Test error');
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      error.print({ includeStack: false, indent: 4 });

      expect(consoleErrorSpy).toHaveBeenCalledTimes(1);

      consoleErrorSpy.mockRestore();
    });

    it('应该在抛出错误前打印', () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      try {
        throw new UnError('Test error').print();
      } catch (err) {
        expect(UnError.isUnError(err)).toBe(true);
        expect((err as UnError).message).toBe('Test error');
      }

      expect(consoleErrorSpy).toHaveBeenCalledTimes(1);

      consoleErrorSpy.mockRestore();
    });
  });

  describe('format with cleanStack', () => {
    it('应该在格式化时清理堆栈', () => {
      const error = new UnError('Test error');
      const formatted = error.format({
        includeStack: true,
        cleanStack: {
          removeNodeInternals: true
        }
      });

      expect(formatted).toContain('Test error');
      expect(formatted).toContain('Stack:');
      // Node.js 内部模块应该被移除
      expect(formatted).not.toContain('node:internal');
    });

    it('应该支持移除 node_modules', () => {
      const error = new UnError('Test error');
      const formatted = error.format({
        includeStack: true,
        cleanStack: {
          removeNodeModules: true
        }
      });

      expect(formatted).toContain('Test error');
      // node_modules 应该被移除
      expect(formatted).not.toContain('node_modules');
    });

    it('应该支持移除匿名函数', () => {
      const error = new UnError('Test error');
      const formatted = error.format({
        includeStack: true,
        cleanStack: {
          removeAnonymous: true
        }
      });

      expect(formatted).toContain('Test error');
      // 匿名函数应该被移除
      expect(formatted).not.toContain('<anonymous>');
    });

    it('应该支持组合多个清理选项', () => {
      const error = new UnError('Test error');
      const formatted = error.format({
        includeStack: true,
        cleanStack: {
          removeNodeInternals: true,
          removeNodeModules: true,
          removeAnonymous: true
        }
      });

      expect(formatted).toContain('Test error');
      expect(formatted).not.toContain('node:internal');
      expect(formatted).not.toContain('node_modules');
      expect(formatted).not.toContain('<anonymous>');
    });

    it('应该在没有 cleanStack 选项时保留原始堆栈', () => {
      const error = new UnError('Test error');
      const formatted = error.format({
        includeStack: true
      });

      expect(formatted).toContain('Test error');
      expect(formatted).toContain('Stack:');
    });
  });

  describe('formatChain with cleanStack', () => {
    it('应该在格式化错误链时清理堆栈', () => {
      const cause = new Error('Original error');
      const error = new UnError('Test error', cause);
      const formatted = error.formatChain({
        includeStack: true,
        cleanStack: {
          removeNodeInternals: true
        }
      });

      expect(formatted).toContain('Test error');
      expect(formatted).toContain('Original error');
      expect(formatted).not.toContain('node:internal');
    });

    it('应该在错误链中的所有错误上应用清理', () => {
      const error3 = new Error('Level 3');
      const error2 = new UnError('Level 2', error3);
      const error1 = new UnError('Level 1', error2);
      const formatted = error1.formatChain({
        includeStack: true,
        cleanStack: {
          removeNodeInternals: true,
          removeNodeModules: true
        }
      });

      expect(formatted).toContain('Level 1');
      expect(formatted).toContain('Level 2');
      expect(formatted).toContain('Level 3');
      expect(formatted).not.toContain('node:internal');
      expect(formatted).not.toContain('node_modules');
    });

    it('应该支持在格式化链时组合清理选项', () => {
      const cause = new Error('Database error');
      const error = new UnError('Service error', cause);
      const formatted = error.formatChain({
        includeStack: true,
        cleanStack: {
          removeNodeInternals: true,
          removeNodeModules: true,
          removeAnonymous: true
        }
      });

      expect(formatted).toContain('Service error');
      expect(formatted).toContain('Database error');
      expect(formatted).not.toContain('node:internal');
      expect(formatted).not.toContain('node_modules');
      expect(formatted).not.toContain('<anonymous>');
    });
  });
});
