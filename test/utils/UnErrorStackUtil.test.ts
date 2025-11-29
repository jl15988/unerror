import { describe, it, expect } from 'vitest';
import { UnErrorStackUtil } from '../../src/utils/UnErrorStackUtil';

describe('UnErrorStackUtil', () => {
  describe('parseStackFromString', () => {
    it('应该解析堆栈跟踪字符串', () => {
      const stack = `Error: Test error
    at testFunction (test.ts:10:15)
    at main (index.ts:20:5)`;

      const frames = UnErrorStackUtil.parseStackFromString(stack);

      expect(frames).toHaveLength(2);
      expect(frames[0]?.functionName).toBe('testFunction');
      expect(frames[0]?.fileName).toBe('test.ts');
      expect(frames[0]?.lineNumber).toBe(10);
      expect(frames[0]?.columnNumber).toBe(15);
    });

    it('应该返回空数组如果堆栈为空', () => {
      expect(UnErrorStackUtil.parseStackFromString(undefined)).toEqual([]);
      expect(UnErrorStackUtil.parseStackFromString('')).toEqual([]);
    });

    it('应该跳过空行', () => {
      const stack = `Error: Test error
    at testFunction (test.ts:10:15)

    at main (index.ts:20:5)`;

      const frames = UnErrorStackUtil.parseStackFromString(stack);

      expect(frames).toHaveLength(2);
    });
  });

  describe('parseStackFrame', () => {
    it('应该解析标准堆栈帧', () => {
      const line = '    at testFunction (test.ts:10:15)';
      const frame = UnErrorStackUtil.parseStackFrame(line);

      expect(frame).toBeDefined();
      expect(frame?.functionName).toBe('testFunction');
      expect(frame?.fileName).toBe('test.ts');
      expect(frame?.lineNumber).toBe(10);
      expect(frame?.columnNumber).toBe(15);
    });

    it('应该解析没有函数名的堆栈帧', () => {
      const line = '    at test.ts:10:15';
      const frame = UnErrorStackUtil.parseStackFrame(line);

      expect(frame).toBeDefined();
      expect(frame?.fileName).toBe('test.ts');
      expect(frame?.lineNumber).toBe(10);
      expect(frame?.columnNumber).toBe(15);
    });

    it('应该解析带路径的堆栈帧', () => {
      const line = '    at testFunction (d:\\project\\src\\test.ts:10:15)';
      const frame = UnErrorStackUtil.parseStackFrame(line);

      expect(frame).toBeDefined();
      expect(frame?.functionName).toBe('testFunction');
      expect(frame?.fileName).toBe('d:\\project\\src\\test.ts');
    });

    it('应该处理无法解析的行', () => {
      const line = '    some random text';
      const frame = UnErrorStackUtil.parseStackFrame(line);

      expect(frame).toBeDefined();
      expect(frame?.raw).toBe(line);
      expect(frame?.functionName).toBeUndefined();
    });
  });

  describe('cleanStackTrace', () => {
    const sampleStack = `Error: Test error
    at testFunction (d:\\project\\src\\test.ts:10:15)
    at Object.<anonymous> (d:\\project\\src\\index.ts:20:5)
    at Module._compile (node:internal/modules/cjs/loader:1364:14)
    at node:internal/modules/cjs/loader:1503:10
    at Function.Module._load (node:internal/modules/cjs/loader:1019:12)
    at Module.require (d:\\project\\node_modules\\some-lib\\index.js:5:10)
    at <anonymous> (d:\\project\\src\\anonymous.ts:15:20)
    at processTicksAndRejections (node:internal/process/task_queues:95:5)`;

    it('应该返回原始堆栈如果没有选项', () => {
      const result = UnErrorStackUtil.cleanStackTrace(sampleStack);
      expect(result).toBe(sampleStack);
    });

    it('应该返回 undefined 如果堆栈为空', () => {
      expect(UnErrorStackUtil.cleanStackTrace(undefined)).toBeUndefined();
    });

    it('应该移除 Node.js 内部模块', () => {
      const result = UnErrorStackUtil.cleanStackTrace(sampleStack, {
        removeNodeInternals: true
      });

      expect(result).not.toContain('node:internal');
      expect(result).toContain('testFunction');
      expect(result).toContain('test.ts');
    });

    it('应该移除 node_modules', () => {
      const result = UnErrorStackUtil.cleanStackTrace(sampleStack, {
        removeNodeModules: true
      });

      expect(result).not.toContain('node_modules');
      expect(result).toContain('testFunction');
    });

    it('应该移除匿名函数', () => {
      const result = UnErrorStackUtil.cleanStackTrace(sampleStack, {
        removeAnonymous: true
      });

      expect(result).not.toContain('<anonymous>');
      expect(result).toContain('testFunction');
    });

    it('应该组合多个选项', () => {
      const result = UnErrorStackUtil.cleanStackTrace(sampleStack, {
        removeNodeInternals: true,
        removeNodeModules: true,
        removeAnonymous: true
      });

      expect(result).not.toContain('node:internal');
      expect(result).not.toContain('node_modules');
      expect(result).not.toContain('<anonymous>');
      expect(result).toContain('testFunction');
      expect(result).toContain('test.ts');
    });

    it('应该保留错误消息行', () => {
      const result = UnErrorStackUtil.cleanStackTrace(sampleStack, {
        removeNodeInternals: true,
        removeNodeModules: true,
        removeAnonymous: true
      });

      const lines = result!.split('\n');
      expect(lines[0]).toBe('Error: Test error');
    });
  });

  describe('isNodeInternal', () => {
    it('应该识别 node:internal 模块', () => {
      const line = '    at Module._compile (node:internal/modules/cjs/loader:1364:14)';
      // @ts-ignore - 访问私有方法用于测试
      expect(UnErrorStackUtil['isNodeInternal'](line)).toBe(true);
    });

    it('应该识别 (internal/ 模块', () => {
      const line = '    at Function (internal/modules/cjs/loader:1019:12)';
      // @ts-ignore - 访问私有方法用于测试
      expect(UnErrorStackUtil['isNodeInternal'](line)).toBe(true);
    });

    it('应该识别 node: 前缀的模块', () => {
      const line = '    at node:internal/process/task_queues:95:5';
      // @ts-ignore - 访问私有方法用于测试
      expect(UnErrorStackUtil['isNodeInternal'](line)).toBe(true);
    });

    it('应该不匹配普通文件', () => {
      const line = '    at testFunction (test.ts:10:15)';
      // @ts-ignore - 访问私有方法用于测试
      expect(UnErrorStackUtil['isNodeInternal'](line)).toBe(false);
    });
  });

  describe('isNodeModules', () => {
    it('应该识别 node_modules 路径', () => {
      const line = '    at Module.require (d:\\project\\node_modules\\some-lib\\index.js:5:10)';
      // @ts-ignore - 访问私有方法用于测试
      expect(UnErrorStackUtil['isNodeModules'](line)).toBe(true);
    });

    it('应该识别括号中的 node_modules', () => {
      const line = '    at (node_modules/some-lib/index.js:5:10)';
      // @ts-ignore - 访问私有方法用于测试
      expect(UnErrorStackUtil['isNodeModules'](line)).toBe(true);
    });

    it('应该不匹配普通文件', () => {
      const line = '    at testFunction (test.ts:10:15)';
      // @ts-ignore - 访问私有方法用于测试
      expect(UnErrorStackUtil['isNodeModules'](line)).toBe(false);
    });
  });

  describe('isAnonymous', () => {
    it('应该识别 at <anonymous>', () => {
      const line = '    at <anonymous> (test.ts:10:15)';
      // @ts-ignore - 访问私有方法用于测试
      expect(UnErrorStackUtil['isAnonymous'](line)).toBe(true);
    });

    it('应该识别括号中的 <anonymous>', () => {
      const line = '    at testFunction (<anonymous>:10:15)';
      // @ts-ignore - 访问私有方法用于测试
      expect(UnErrorStackUtil['isAnonymous'](line)).toBe(true);
    });

    it('应该不匹配普通函数', () => {
      const line = '    at testFunction (test.ts:10:15)';
      // @ts-ignore - 访问私有方法用于测试
      expect(UnErrorStackUtil['isAnonymous'](line)).toBe(false);
    });
  });
});
