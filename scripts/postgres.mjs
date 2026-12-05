import pg from 'pg';

export class ScriptError extends Error {}

export function connectionUrl() {
  const value = process.env.DATABASE_URL;
  if (!value) throw new ScriptError('Isi DATABASE_URL melalui environment terlebih dahulu.');
  try {
    const url = new URL(value);
    if (!['postgres:', 'postgresql:'].includes(url.protocol)) throw Error();
    return url;
  } catch {
    throw new ScriptError('Format DATABASE_URL tidak valid.');
  }
}

export async function withPostgres(work) {
  const client = new pg.Client({ connectionString: connectionUrl().href, connectionTimeoutMillis: 5000 });
  try {
    await client.connect();
    return await work(client);
  } finally {
    await client.end();
  }
}

export async function inTransaction(client, work, { dryRun = false } = {}) {
  await client.query('BEGIN');
  try {
    const value = await work();
    await client.query(dryRun ? 'ROLLBACK' : 'COMMIT');
    return value;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  }
}

export function reportFailure(operation, error) {
  const details = error instanceof ScriptError
    ? error.message
    : (typeof error?.code === 'string' && /^[A-Z0-9_]+$/.test(error.code) ? `Kode ${error.code}.` : 'Periksa konfigurasi dan akses database.');
  console.error(`${operation} gagal. ${details}`);
  process.exitCode = 1;
}
