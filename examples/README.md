# UnError 示例

这个目录包含了 UnError 库的各种使用示例。

## 运行示例

确保已安装依赖：

```bash
npm install
```

然后使用 tsx 运行任何示例：

```bash
npx tsx examples/01-basic-usage.ts
```

## 示例列表

### 01-basic-usage.ts
基本用法示例，包括：
- 创建简单错误
- 带因果错误的错误
- 禁用堆栈捕获
- 类型检查

```bash
npx tsx examples/01-basic-usage.ts
```

### 02-error-chain.ts
错误链操作示例，包括：
- 构建多层错误链
- 获取和遍历错误链
- 使用 withCause 添加因果错误
- 克隆错误

```bash
npx tsx examples/02-error-chain.ts
```

### 03-serialization.ts
序列化和反序列化示例，包括：
- 基本序列化
- 带错误链的序列化
- 反序列化
- 完整的往返测试
- 模拟网络传输

```bash
npx tsx examples/03-serialization.ts
```

### 04-formatting.ts
格式化输出示例，包括：
- 基本格式化
- 自定义格式选项
- 格式化错误链
- 复杂的多层错误链格式化

```bash
npx tsx examples/04-formatting.ts
```

### 05-stack-parsing.ts
堆栈跟踪解析示例，包括：
- 解析堆栈跟踪
- 显示堆栈帧信息
- 查找特定文件的堆栈帧
- 处理没有堆栈的错误

```bash
npx tsx examples/05-stack-parsing.ts
```

### 06-real-world.ts
真实场景应用示例，包括：
- API 错误处理
- 日志记录
- 错误分析
- 微服务间错误传递

```bash
npx tsx examples/06-real-world.ts
```

### 07-custom-error-classes.ts
自定义错误类示例，包括：
- ValidationError - 表单验证错误
- DatabaseError - 数据库错误
- HttpError - HTTP 请求错误
- 错误链中使用自定义错误
- 实际应用场景（用户注册、API 调用）
- 序列化和传输
- 最佳实践总结

```bash
npx tsx examples/07-custom-error-classes.ts
```

### 08-print-method.ts
打印错误栈示例，包括：
- 基本打印
- 打印错误链
- 自定义格式选项
- 链式调用
- 调试中使用
- 复杂错误链打印
- 直接通过 console 方法打印

```bash
npx tsx examples/08-print-method.ts
```

## 一次运行所有示例

```bash
npx tsx examples/01-basic-usage.ts && \
npx tsx examples/02-error-chain.ts && \
npx tsx examples/03-serialization.ts && \
npx tsx examples/04-formatting.ts && \
npx tsx examples/05-stack-parsing.ts && \
npx tsx examples/06-real-world.ts && \
npx tsx examples/07-custom-error-classes.ts && \
npx tsx examples/08-print-method.ts
```

或者在 Windows PowerShell 中：

```powershell
npx tsx examples/01-basic-usage.ts; npx tsx examples/02-error-chain.ts; npx tsx examples/03-serialization.ts; npx tsx examples/04-formatting.ts; npx tsx examples/05-stack-parsing.ts; npx tsx examples/06-real-world.ts; npx tsx examples/07-custom-error-classes.ts; npx tsx examples/08-print-method.ts
```

或者使用 npm 脚本：

```bash
npm run examples
```

## 注意事项

- 这些示例使用 `tsx` 来直接运行 TypeScript 文件
- 如果没有安装 `tsx`，可以全局安装：`npm install -g tsx`
- 或者使用 npx 运行（如上所示）
