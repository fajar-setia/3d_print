import { DatabaseSync } from 'node:sqlite';
import { resolve } from 'node:path';
import { inTransaction, reportFailure, ScriptError, withPostgres } from './postgres.mjs';

const tables = [
  'users', 'sessions', 'categories', 'products', 'materials', 'material_movements',
  'sales', 'sale_items', 'sale_status_audit', 'expense_categories', 'expenses', 'settings',
];
const legacyDefaults = {
  'materials.stock_grams': BigInt(0),
  'expenses.included_in_item_cost': BigInt(0),
  'expenses.image_url': null,
};
const totals = {
  sales: ['subtotal', 'discount', 'additional_cost', 'total'],
  sale_items: ['subtotal'],
  expenses: ['amount'],
  materials: ['stock_grams'],
  material_movements: ['delta_grams', 'balance_grams'],
};
const quote = name => '"' + name.replaceAll('"', '""') + '"';

function sourceRows(source, table, columns, sourceTables) {
  if (table === 'material_movements' && !sourceTables.has(table)) return [];
  if (!sourceTables.has(table)) throw new ScriptError(`Tabel sumber tidak tersedia (${table}).`);
  const present = new Set(source.prepare('SELECT name FROM pragma_table_info(?)').all(table).map(row => row.name));
  const removed = [...present].filter(name => !columns.some(col => col.column_name === name));
  if (removed.length) throw new ScriptError(`Ada kolom sumber tanpa tujuan (${table}).`);
  const projection = columns.map(({ column_name: name }) => {
    if (present.has(name)) return quote(name);
    if (Object.hasOwn(legacyDefaults, `${table}.${name}`)) return `NULL AS ${quote(name)}`;
    throw new ScriptError(`Kolom sumber tidak tersedia (${table}.${name}).`);
  });
  const rows = source.prepare(`SELECT ${projection.join(', ')} FROM ${quote(table)}`);
  rows.setReadBigInts(true);
  return (function* () {
    for (const row of rows.iterate()) {
      yield columns.map(({ column_name: name, data_type: type }) => {
        const value = present.has(name) ? row[name] : legacyDefaults[`${table}.${name}`];
        if (value !== null && typeof value !== (type === 'bigint' ? 'bigint' : 'string')) {
          throw new ScriptError(`Tipe nilai SQLite tidak cocok (${table}.${name}).`);
        }
        return value;
      });
    }
  })();
}

async function importTable(client, source, table, columns, sourceTables) {
  const names = columns.map(col => col.column_name);
  const financialFields = totals[table] ?? [];
  const sums = financialFields.map(() => BigInt(0));
  const tableName = quote(table);
  let count = 0;

  // Limit each batch to keep below PostgreSQL's bind parameter limit.
  const batch = [];
  async function insertBatch() {
    const placeholders = batch.map((row, i) => '(' + row.map((_, j) => '$' + (i * names.length + j + 1)).join(', ') + ')');
    const listed = names.map(quote).join(', ');
    const inserted = await client.query(
      `INSERT INTO ${tableName} (${listed}) VALUES ${placeholders.join(', ')} RETURNING ${listed}`,
      batch.flat(),
    );
    if (inserted.rowCount !== batch.length || inserted.rows.some((row, i) =>
      names.some((name, j) => row[name] !== (typeof batch[i][j] === 'bigint' ? String(batch[i][j]) : batch[i][j])))) {
      throw new ScriptError(`Nilai sumber dan tujuan berbeda (${table}).`);
    }
    batch.length = 0;
  }

  const financialIndexes = financialFields.map(name => names.indexOf(name));
  for (const row of sourceRows(source, table, columns, sourceTables)) {
    financialIndexes.forEach((index, i) => { sums[i] += row[index]; });
    count++;
    batch.push(row);
    if (batch.length === 250) await insertBatch();
  }
  if (batch.length) await insertBatch();

  const aggregates = financialFields.map(name => `COALESCE(SUM(${quote(name)}), 0)::text AS ${quote(name)}`);
  const destination = (await client.query(
    `SELECT COUNT(*)::text AS count${aggregates.length ? ', ' + aggregates.join(', ') : ''} FROM ${tableName}`,
  )).rows[0];
  if (destination.count !== String(count) || financialFields.some((name, i) => destination[name] !== String(sums[i]))) {
    throw new ScriptError(`Jumlah baris atau total tidak cocok (${table}).`);
  }
  return count;
}

async function validateFinancialBalances(client) {
  const checks = [
    ['total penjualan', `SELECT 1 FROM sales s
      LEFT JOIN (SELECT sale_id, SUM(subtotal) AS subtotal FROM sale_items GROUP BY sale_id) i ON i.sale_id=s.id
      WHERE s.subtotal <> COALESCE(i.subtotal, 0) OR s.total <> s.subtotal::numeric - s.discount + s.additional_cost
      UNION ALL SELECT 1 FROM sale_items WHERE subtotal <> quantity::numeric * unit_price LIMIT 1`],
    ['saldo material', `SELECT 1 FROM materials m
      JOIN LATERAL (SELECT balance_grams FROM material_movements WHERE material_id=m.id ORDER BY id DESC LIMIT 1) last_move ON true
      WHERE m.stock_grams <> last_move.balance_grams
      UNION ALL SELECT 1 FROM (
        SELECT delta_grams, balance_grams, LAG(balance_grams) OVER (PARTITION BY material_id ORDER BY id) AS previous_balance
        FROM material_movements
      ) movement WHERE balance_grams <> previous_balance::numeric + delta_grams LIMIT 1`],
  ];
  for (const [label, sql] of checks) {
    if ((await client.query(sql)).rowCount) throw new ScriptError(`Validasi ${label} gagal.`);
  }
}

async function importDatabase(client, source) {
  const schema = await client.query(`SELECT table_name, column_name, data_type, is_identity
    FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = ANY($1::text[])
    ORDER BY ordinal_position`, [tables]);
  const byTable = Map.groupBy(schema.rows, row => row.table_name);
  if (byTable.size !== tables.length) throw new ScriptError('Terapkan migrasi skema PostgreSQL terlebih dahulu.');

  // Block concurrent writes until validation and identity resets have completed.
  await client.query(`LOCK TABLE ${tables.map(quote).join(', ')} IN SHARE ROW EXCLUSIVE MODE`);
  for (const table of tables) {
    if ((await client.query(`SELECT 1 FROM ${quote(table)} LIMIT 1`)).rowCount) {
      throw new ScriptError(`Tabel tujuan sudah berisi data (${table}).`);
    }
  }

  const sourceTables = new Set(source.prepare("SELECT name FROM sqlite_schema WHERE type='table'").all().map(row => row.name));
  const counts = {};
  for (const table of tables) {
    const columns = byTable.get(table);
    counts[table] = await importTable(client, source, table, columns, sourceTables);
  }
  // PostgreSQL checks destination foreign keys during each insert.
  await client.query('SET CONSTRAINTS ALL IMMEDIATE');
  await validateFinancialBalances(client);
  for (const table of tables) {
    for (const { column_name: column } of byTable.get(table).filter(col => col.is_identity === 'YES')) {
      const { max_id } = (await client.query(`SELECT MAX(${quote(column)})::text AS max_id FROM ${quote(table)}`)).rows[0];
      const maximum = BigInt(max_id ?? 0);
      const next = maximum < BigInt(1) ? BigInt(1) : maximum + BigInt(1);
      if (next > BigInt('9223372036854775807')) throw new ScriptError(`Identity habis (${table}).`);
      // RESTART is transactional, including during a dry run.
      await client.query(`ALTER TABLE ${quote(table)} ALTER COLUMN ${quote(column)} RESTART WITH ${next}`);
    }
  }
  return counts;
}

let source;
try {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const paths = args.filter(arg => arg !== '--dry-run');
  if (paths.length > 1 || paths.some(arg => arg.startsWith('-'))) {
    throw new ScriptError('Gunakan [--dry-run] [lokasi-backup.sqlite].');
  }

  source = new DatabaseSync(resolve(paths[0] ?? 'data/app-sebelum-postgres.sqlite'), { readOnly: true });
  source.exec('BEGIN');
  if (source.prepare('PRAGMA quick_check').all().some(row => row.quick_check !== 'ok')) {
    throw new ScriptError('Pemeriksaan integritas SQLite gagal.');
  }
  if (source.prepare('PRAGMA foreign_key_check').get()) {
    throw new ScriptError('Backup SQLite berisi relasi foreign key yang tidak valid.');
  }
  const counts = await withPostgres(client => inTransaction(client, () => importDatabase(client, source), { dryRun }));
  console.table(counts);
  console.log(dryRun ? 'Validasi dry-run selesai. Transaksi dibatalkan.' : 'Impor selesai. Jumlah dan nilai baris, relasi, total, serta saldo tervalidasi.');
} catch (error) {
  reportFailure('Impor SQLite', error);
} finally {
  source?.close();
}
