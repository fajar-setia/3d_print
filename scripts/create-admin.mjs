import { scryptSync, randomBytes } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { reportFailure, ScriptError, withPostgres } from './postgres.mjs';

try {
  const username = process.argv[2] || 'admin';
  if (!/^[a-zA-Z0-9_-]{3,40}$/.test(username)) throw new ScriptError('Username harus 3-40 huruf/angka/_/-.');
  process.stdout.write('Password admin: ');
  const hiddenOutput = new Writable({ write(_chunk, _encoding, done) { done(); } });
  const prompt = createInterface({ input: process.stdin, output: hiddenOutput, terminal: Boolean(process.stdin.isTTY) });
  let password;
  try {
    password = await prompt.question('');
  } finally {
    prompt.close();
    process.stdout.write('\n');
  }
  if (password.length < 12) throw new ScriptError('Password minimal 12 karakter.');
  const salt = randomBytes(16).toString('hex');
  const hash = salt + ':' + scryptSync(password, salt, 64).toString('hex');
  await withPostgres(client => client.query(
    'INSERT INTO users(username,password_hash) VALUES($1,$2) ON CONFLICT(username) DO UPDATE SET password_hash=excluded.password_hash',
    [username, hash],
  ));
  process.stdout.write('Akun admin tersimpan.\n');
} catch (error) {
  reportFailure('Penyimpanan akun admin', error);
}
