import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';

if (process.platform === 'linux' && process.arch === 'x64') {
  const require = createRequire(import.meta.url);
  try {
    require.resolve('@rolldown/binding-linux-x64-gnu');
  } catch {
    const rolldownPkg = require('rolldown/package.json');
    const targetPkg = `@rolldown/binding-linux-x64-gnu@${rolldownPkg.version}`;
    console.log(`[ensure-rolldown] Installing missing Linux binding: ${targetPkg}`);
    execSync(`npm install --no-save ${targetPkg}`, { stdio: 'inherit' });
  }
}
