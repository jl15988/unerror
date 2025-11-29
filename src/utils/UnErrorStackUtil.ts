import {StackFrame} from "../core/types";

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
}