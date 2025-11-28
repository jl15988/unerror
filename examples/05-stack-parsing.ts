/**
 * 示例 5: 堆栈跟踪解析
 * 
 * 运行方式: npx tsx examples/05-stack-parsing.ts
 */

import { UnError } from '../src/index.js';

console.log('=== 示例 5: 堆栈跟踪解析 ===\n');

// 创建一个有堆栈的错误
function level3() {
  return new UnError('Error at level 3');
}

function level2() {
  return level3();
}

function level1() {
  return level2();
}

const error = level1();

// 1. 解析堆栈
console.log('1. 解析堆栈跟踪:');
const frames = error.parseStack();
console.log(`解析到 ${frames.length} 个堆栈帧\n`);

// 2. 显示前 5 个堆栈帧
console.log('2. 前 5 个堆栈帧:');
frames.slice(0, 5).forEach((frame, index) => {
  console.log(`[${index}]`);
  if (frame.functionName) {
    console.log(`  函数: ${frame.functionName}`);
  }
  if (frame.fileName) {
    console.log(`  文件: ${frame.fileName}`);
  }
  if (frame.lineNumber !== undefined) {
    console.log(`  行号: ${frame.lineNumber}`);
  }
  if (frame.columnNumber !== undefined) {
    console.log(`  列号: ${frame.columnNumber}`);
  }
  console.log(`  原始: ${frame.raw}`);
  console.log();
});

// 3. 查找特定文件的堆栈帧
console.log('3. 查找示例文件中的堆栈帧:');
const exampleFrames = frames.filter(frame => 
  frame.fileName?.includes('examples')
);
console.log(`找到 ${exampleFrames.length} 个来自示例文件的堆栈帧:`);
exampleFrames.forEach(frame => {
  console.log(`  - ${frame.functionName || '(anonymous)'} at ${frame.fileName}:${frame.lineNumber}`);
});
console.log();

// 4. 没有堆栈的错误
console.log('4. 没有堆栈的错误:');
const noStackError = new UnError('Error without stack', undefined, false);
noStackError.stack = undefined;
const noFrames = noStackError.parseStack();
console.log('堆栈帧数量:', noFrames.length);
console.log();
