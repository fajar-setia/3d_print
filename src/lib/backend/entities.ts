import type { NextRequest } from 'next/server';
import { database } from './db';
import { Prisma } from './generated/prisma/client';
import { bad, body, date, flag, id, money, result, str } from './http';
import type { Obj } from './http';

const entitySections = new Set(['categories', 'products', 'materials', 'expense-categories', 'expenses', 'sales']);
export const isEntitySection = (section: string) => entitySections.has(section);

const activeFlag = (value: unknown) => BigInt(flag(value));
const optionalId = (value: unknown) => value ? BigInt(id(value)) : null;

function categoryValues(b: Obj) {
  const name = str(b.name, 150);
  if (!name) throw Error('Nama kategori wajib diisi');
  return { name, description: str(b.description, 2000), active: activeFlag(b.active) };
}

function expenseCategoryValues(b: Obj) {
  const name = str(b.name, 150);
  if (!name) throw Error('Nama kategori biaya wajib diisi');
  return { name, active: activeFlag(b.active) };
}

async function productValues(b: Obj) {
  const name = str(b.name, 150);
  const price = money(b.price), cost = money(b.production_cost ?? 0);
  if (!name || price === null || cost === null) throw Error('Nama dan nominal produk tidak valid');
  const category_id = optionalId(b.category_id);
  if (category_id && !await database().category.findUnique({ where: { id: category_id }, select: { id: true } })) {
    throw Error('Kategori tidak ditemukan');
  }
  return {
    name, sku: str(b.sku, 80) || null, category_id, description: str(b.description, 2000),
    image_url: str(b.image_url, 1000) || null, price: BigInt(price), production_cost: BigInt(cost),
    active: activeFlag(b.active), notes: str(b.notes, 2000),
  };
}

function materialValues(b: Obj) {
  const name = str(b.name, 150);
  const price = money(b.price_per_kg ?? 0);
  if (!name || price === null) throw Error('Nama dan harga material tidak valid');
  return {
    name, brand: str(b.brand, 100), color: str(b.color, 100), price_per_kg: BigInt(price), notes: str(b.notes, 2000),
    ...(Object.hasOwn(b, 'unit') ? { unit: str(b.unit, 30) || 'gram' } : {}),
  };
}

async function expenseValues(b: Obj) {
  const amount = money(b.amount), expenseDate = date(b.date);
  if (!expenseDate || !str(b.description) || amount === null) throw Error('Tanggal, deskripsi, dan nominal pengeluaran wajib valid');
  const category_id = optionalId(b.category_id), sale_id = optionalId(b.sale_id), product_id = optionalId(b.product_id);
  const client = database();
  if (category_id && !await client.expenseCategory.findUnique({ where: { id: category_id }, select: { id: true } })) {
    throw Error('Kategori biaya tidak ditemukan');
  }
  if (sale_id && !await client.sale.findUnique({ where: { id: sale_id }, select: { id: true } })) {
    throw Error('Penjualan tidak ditemukan');
  }
  if (product_id && !await client.product.findUnique({ where: { id: product_id }, select: { id: true } })) {
    throw Error('Produk tidak ditemukan');
  }
  const image_url = str(b.image_url, 1000) || null;
  if (image_url && !/^\/api\/product-image\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(image_url)) {
    throw Error('Foto bukti pengeluaran tidak valid');
  }
  return {
    date: expenseDate, category_id, description: str(b.description, 2000), amount: BigInt(amount),
    sale_id, product_id, included_in_item_cost: BigInt(b.included_in_item_cost === true ? 1 : 0),
    notes: str(b.notes, 2000), ...(Object.hasOwn(b, 'image_url') ? { image_url } : {}),
  };
}

type RecordKey = { id: bigint };
type EntityModel<Data> = {
  findUnique(args: { where: RecordKey; select?: { id: true } }): Promise<unknown>;
  findMany(args: { orderBy: { id: 'desc' }; take: number }): Promise<unknown>;
  create(args: { data: Data }): Promise<unknown>;
  update(args: { where: RecordKey; data: Data }): Promise<unknown>;
  deleteMany(args: { where: RecordKey }): Promise<{ count: number }>;
};

const searchTables = {
  categories: Prisma.sql`categories`,
  products: Prisma.sql`products`,
  materials: Prisma.sql`materials`,
};

async function crud<Data>(
  model: EntityModel<Data>,
  values: (b: Obj) => Data | Promise<Data>,
  r: NextRequest,
  sub?: string,
  searchTable?: keyof typeof searchTables,
  archive?: (where: RecordKey) => Promise<{ count: number }>,
) {
  const where = { id: BigInt(id(sub)) };
  if (r.method === 'GET') {
    if (sub) {
      const row = await model.findUnique({ where });
      return row ? result(row) : bad('Data tidak ditemukan', 404);
    }
    const q = str(r.nextUrl.searchParams.get('q'), 100);
    if (q && searchTable) {
      // Preserve the original ASCII case folding and literal backslashes.
      const pattern = '%' + q.replace(/[A-Z]/g, letter => letter.toLowerCase()) + '%';
      return result(await database().$queryRaw`
        SELECT * FROM ${searchTables[searchTable]}
        WHERE translate(name, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz') LIKE ${pattern} ESCAPE ''
        ORDER BY id DESC LIMIT 500
      `);
    }
    return result(await model.findMany({ orderBy: { id: 'desc' }, take: 500 }));
  }
  if (r.method === 'POST') return result(await model.create({ data: await values(await body(r)) }), 201);
  if (r.method === 'PUT') {
    if (!sub || !await model.findUnique({ where, select: { id: true } })) return bad('Data tidak ditemukan', 404);
    const data = await values(await body(r));
    try {
      return result(await model.update({ where, data }));
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') return bad('Data tidak ditemukan', 404);
      throw error;
    }
  }
  if (r.method === 'DELETE' && sub) {
    const { count } = archive ? await archive(where) : await model.deleteMany({ where });
    return count ? result({ ok: true }) : bad('Data tidak ditemukan', 404);
  }
  return bad('Metode tidak diizinkan', 405);
}

export function handleEntity(section: string, sub: string | undefined, r: NextRequest) {
  const client = database();
  const archived = { active: BigInt(0) };
  switch (section) {
    case 'categories':
      return crud(client.category, categoryValues, r, sub, 'categories', where =>
        client.category.updateMany({ where, data: archived }));
    case 'expense-categories':
      return crud(client.expenseCategory, expenseCategoryValues, r, sub, undefined, where =>
        client.expenseCategory.updateMany({ where, data: archived }));
    case 'products':
      return crud(client.product, productValues, r, sub, 'products', where =>
        client.product.updateMany({ where, data: archived }));
    case 'materials':
      return crud(client.material, materialValues, r, sub, 'materials');
    case 'expenses':
      return crud(client.expense, expenseValues, r, sub);
    default:
      return bad('Endpoint tidak ditemukan', 404);
  }
}
