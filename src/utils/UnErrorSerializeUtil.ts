import {UnError} from "../core/BaseError";
import {SerializedError} from "../core/types";

/**
 * UnError 序列化工具
 */
export class UnErrorSerializeUtil {

  /**
   * 序列化因果错误
   *
   * @param cause - 因果错误
   * @returns 序列化后的错误对象
   */
  public static serializeCause(cause: Error | UnError): SerializedError {
    // 如果是 UnError 实例，使用其 toJSON 方法
    if (cause instanceof UnError) {
      return cause.toJSON();
    }

    // 否则手动构建序列化对象
    const serialized: SerializedError = {
      name: cause.name || 'Error',
      message: cause.message || '',
      timestamp: Date.now()
    };

    if (cause.stack !== undefined) {
      serialized.stack = cause.stack;
    }

    // 检查是否有 cause 属性（ES2022 Error cause）
    if ('cause' in cause && cause.cause !== undefined) {
      serialized.cause = this.serializeCause(cause.cause as Error);
    }

    return serialized;
  }
}