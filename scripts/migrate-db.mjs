import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { reportFailure, ScriptError } from './postgres.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(import.meta.url);

function prisma(args) {
  const cli = require.resolve('prisma/build/index.js');
  const { status, error } = spawnSync(process.execPath, [cli, ...args], {
    cwd: root, stdio: 'ignore', windowsHide: true,
  });
  if (error || status !== 0) throw new ScriptError(`Prisma ${args.slice(0, 2).join(' ')} gagal. Jalankan CLI Prisma untuk melihat detail.`);
}

try {
  const args = process.argv.slice(2);
  if (!args.length) {
    prisma(['migrate', 'deploy']);
    console.log('Migrasi Prisma selesai.');
  } else if (args.length === 1 && args[0] === '--check') {
    prisma(['migrate', 'status']);
    console.log('Koneksi dan riwayat migrasi Prisma tervalidasi.');
  } else {
    throw new ScriptError('Gunakan [--check].');
  }
} catch (error) {
  reportFailure('Migrasi skema', error);
}
