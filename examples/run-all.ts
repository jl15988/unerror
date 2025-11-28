/**
 * 运行所有示例
 * 
 * 运行方式: npx tsx examples/run-all.ts
 */

import { execSync } from 'child_process';
import { readdirSync } from 'fs';
import { join } from 'path';

const examplesDir = new URL('.', import.meta.url).pathname;
const examples = readdirSync(examplesDir)
  .filter(file => file.match(/^\d+-.*\.ts$/))
  .sort();

console.log('🚀 运行所有示例...\n');
console.log('='.repeat(60));

for (const example of examples) {
  console.log(`\n📝 运行: ${example}\n`);
  console.log('='.repeat(60));
  
  try {
    execSync(`npx tsx ${join(examplesDir, example)}`, {
      stdio: 'inherit',
      encoding: 'utf-8'
    });
  } catch (error) {
    console.error(`❌ 运行 ${example} 时出错`);
  }
  
  console.log('\n' + '='.repeat(60));
}

console.log('\n✅ 所有示例运行完成！');
