import {CleanStackOptions, StackFrame} from "../core/types";

/**
 * UnError stack trace utility
 */
export class UnErrorStackUtil {

  /**
   * Parse stack trace from string
   *
   * @param stack - Stack trace string
   * @returns Stack frame array
   */
  public static parseStackFromString(stack: string | undefined): StackFrame[] {
    if (!stack) {
      return [];
    }

    const lines = stack.split('\n');
    const frames: StackFrame[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i]?.trim();
      if (!line) continue;

      const frame = this.parseStackFrame(line);
      if (frame) {
        frames.push(frame);
      }
    }

    return frames;
  }

  /**
   * Parse a single stack frame
   *
   * @param line - Stack frame string
   * @returns Parsed stack frame information
   */
  public static parseStackFrame(line: string): StackFrame | null {
    const nodeMatch = line.match(/at\s+(?:(.+?)\s+\()?(.+?):(\d+):(\d+)\)?/);
    if (nodeMatch) {
      return {
        functionName: nodeMatch[1]?.trim(),
        fileName: nodeMatch[2]?.trim(),
        lineNumber: parseInt(nodeMatch[3]!, 10),
        columnNumber: parseInt(nodeMatch[4]!, 10),
        raw: line
      };
    }

    return {
      raw: line
    };
  }

  /**
   * Clean stack trace
   *
   * Removes internal frames and irrelevant information from stack traces.
   *
   * @param stack - Stack trace string
   * @param options - Cleaning options
   * @returns Cleaned stack trace string
   *
   * @example
   * ```typescript
   * const cleanStack = UnErrorStackUtil.cleanStackTrace(error.stack, {
   *   removeNodeInternals: true,
   *   removeNodeModules: false
   * });
   * ```
   */
  public static cleanStackTrace(
    stack: string | undefined,
    options: CleanStackOptions = {}
  ): string | undefined {
    if (!stack) {
      return stack;
    }

    const lines = stack.split('\n');
    const filteredLines: string[] = [lines[0]!]; // 保留错误消息

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i]!;

      // 移除 Node.js 内部模块
      if (options.removeNodeInternals && this.isNodeInternal(line)) {
        continue;
      }

      // 移除 node_modules
      if (options.removeNodeModules && this.isNodeModules(line)) {
        continue;
      }

      // 移除匿名函数
      if (options.removeAnonymous && this.isAnonymous(line)) {
        continue;
      }

      filteredLines.push(line);
    }

    return filteredLines.join('\n');
  }

  /**
   * Check if a stack frame line is from Node.js internal modules
   *
   * @param line - Stack frame line
   * @returns true if the line is from Node.js internals
   */
  private static isNodeInternal(line: string): boolean {
    // 匹配 node:internal, node:, (internal/, (node:
    return /\bnode:internal\//.test(line) ||
           /\(internal\//.test(line) ||
           /\bnode:[a-z_]+/.test(line) ||
           /at\s+node:/.test(line);
  }

  /**
   * Check if a stack frame line is from node_modules
   *
   * @param line - Stack frame line
   * @returns true if the line is from node_modules
   */
  private static isNodeModules(line: string): boolean {
    // 匹配路径中的 node_modules，确保是路径分隔符包围的
    return /[\/\\]node_modules[\/\\]/.test(line) ||
           /\(.*node_modules.*\)/.test(line);
  }

  /**
   * Check if a stack frame line is from an anonymous function
   *
   * @param line - Stack frame line
   * @returns true if the line is from an anonymous function
   */
  private static isAnonymous(line: string): boolean {
    // 匹配 <anonymous> 或 at <anonymous>
    return /at\s+<anonymous>/.test(line) ||
           /<anonymous>/.test(line);
  }
}