import {StackFrame} from "../core/types";

/**
 * UnError 错误栈工具
 */
export class UnErrorStackUtil {

  /**
   * 从字符串解析堆栈跟踪
   *
   * @param stack - 堆栈跟踪字符串
   * @returns 堆栈帧数组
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
   * 解析单个堆栈帧
   *
   * @param line - 堆栈帧字符串
   * @returns 解析后的堆栈帧信息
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
}