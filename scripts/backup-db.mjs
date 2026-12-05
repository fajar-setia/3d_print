import { spawn } from 'node:child_process';
import { mkdir, open, unlink } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { connectionUrl, reportFailure, ScriptError } from './postgres.mjs';

function dumpEnvironment() {
  const url = connectionUrl();
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (key === 'DATABASE_URL' || /^PG/i.test(key)) delete env[key];
  }
  const options = {
    host: 'PGHOST', hostaddr: 'PGHOSTADDR', port: 'PGPORT', dbname: 'PGDATABASE',
    user: 'PGUSER', password: 'PGPASSWORD', passfile: 'PGPASSFILE', sslmode: 'PGSSLMODE',
    sslrootcert: 'PGSSLROOTCERT', sslcert: 'PGSSLCERT', sslkey: 'PGSSLKEY',
    sslcrl: 'PGSSLCRL', sslcrldir: 'PGSSLCRLDIR', sslnegotiation: 'PGSSLNEGOTIATION',
    ssl_min_protocol_version: 'PGSSLMINPROTOCOLVERSION', ssl_max_protocol_version: 'PGSSLMAXPROTOCOLVERSION',
    application_name: 'PGAPPNAME', connect_timeout: 'PGCONNECT_TIMEOUT', options: 'PGOPTIONS',
    channel_binding: 'PGCHANNELBINDING', target_session_attrs: 'PGTARGETSESSIONATTRS',
  };
  Object.assign(env, {
    PGHOST: url.hostname.replace(/^\[|\]$/g, ''),
    PGPORT: url.port || '5432',
    PGDATABASE: decodeURIComponent(url.pathname.slice(1)),
    PGUSER: decodeURIComponent(url.username),
    PGCONNECT_TIMEOUT: '5',
  });
  if (url.password) env.PGPASSWORD = decodeURIComponent(url.password);
  for (const [key, value] of url.searchParams) {
    if (!Object.hasOwn(options, key)) throw new ScriptError('DATABASE_URL berisi opsi yang belum didukung oleh skrip backup.');
    env[options[key]] = value;
  }
  if (!env.PGDATABASE || !env.PGUSER) throw new ScriptError('Cantumkan database dan pengguna dalam DATABASE_URL.');
  return env;
}

function dump(fd, env) {
  return new Promise((resolveDump, reject) => {
    const command = spawn('pg_dump', ['--format=custom', '--no-password'], { env, stdio: ['ignore', fd, 'ignore'] });
    command.on('error', reject);
    command.on('close', code => {
      if (code === 0) resolveDump();
      else reject(new ScriptError(`pg_dump berhenti dengan kode ${code}. Periksa koneksi dan versi klien PostgreSQL.`));
    });
  });
}

const destination = resolve(process.argv[2] || `./backups/app-${new Date().toISOString().replace(/[:.]/g,'-')}.dump`);
try {
  const env = dumpEnvironment();
  await mkdir(dirname(destination), { recursive: true, mode: 0o700 });
  const file = await open(destination, 'wx', 0o600);
  try {
    try {
      await dump(file.fd, env);
    } finally {
      await file.close();
    }
  } catch (error) {
    await unlink(destination);
    throw error;
  }
  console.log(`Backup selesai: ${destination}`);
} catch (error) {
  reportFailure('Backup PostgreSQL', error);
}
