import type { NextRequest } from 'next/server';
import { randomBytes } from 'node:crypto';
import { database, safeInteger, transaction } from './db';
import type { Product } from './generated/prisma/client';
import { Prisma } from './generated/prisma/client';
import { bad, body, date, id, money, period, result, str } from './http';
import type { Obj } from './http';

const detail = {
  items: { orderBy: { id: 'asc' } },
  status_audit: {
    orderBy: { id: 'desc' },
    select: { id: true, field: true, old_value: true, new_value: true, changed_at: true },
  },
} satisfies Prisma.SaleInclude;

const paymentMethods = ['cash', 'transfer', 'ewallet', 'other'];
const paymentStatuses = ['unpaid', 'partial', 'paid'];
const orderStatuses = ['new', 'processing', 'completed', 'cancelled'];
const statusFields = {
  payment_status: paymentStatuses,
  order_status: orderStatuses,
};

async function createSale(r: NextRequest) {
  const b = await body(r), saleDate = date(b.date), raw = Array.isArray(b.items) ? b.items : [];
  const discount = money(b.discount ?? 0), additional = money(b.additional_cost ?? 0);
  const payment_method = str(b.payment_method, 30) || 'cash';
  const payment_status = str(b.payment_status, 30) || 'unpaid';
  const order_status = str(b.order_status, 30) || 'new';
  if (!saleDate || !raw.length || raw.length > 100 || discount === null || additional === null ||
      !paymentMethods.includes(payment_method) || !paymentStatuses.includes(payment_status) || !orderStatuses.includes(order_status)) {
    throw Error('Data penjualan tidak valid');
  }
  const requested = raw.map((item: unknown) => {
    if (!item || typeof item !== 'object') throw Error('Item tidak valid');
    const input = item as Obj;
    return { input, product_id: BigInt(id(input.product_id)) };
  });

  return transaction(async client => {
    const products = await client.$queryRaw<Pick<Product, 'id' | 'name' | 'sku' | 'price' | 'production_cost'>[]>`
      SELECT id,name,sku,price,production_cost FROM products
      WHERE id IN (${Prisma.join(requested.map(item => item.product_id))}) AND active=1
      ORDER BY id FOR SHARE
    `;
    const byId = new Map(products.map(product => [product.id, product]));
    const items = requested.map(({ input, product_id }) => {
      const product = byId.get(product_id);
      if (!product) throw Error('Produk aktif tidak ditemukan');
      const quantity = id(input.quantity);
      const price = money(input.unit_price ?? safeInteger(product.price));
      const cost = money(input.unit_cost ?? safeInteger(product.production_cost));
      if (!quantity || price === null || cost === null) throw Error('Jumlah atau harga item tidak valid');
      return {
        product_id, product_name: product.name, sku: product.sku, quantity: BigInt(quantity),
        unit_price: BigInt(price), unit_cost: BigInt(cost), subtotal: BigInt(quantity) * BigInt(price),
      };
    });
    const subtotal = items.reduce((sum, item) => sum + item.subtotal, BigInt(0));
    const total = subtotal - BigInt(discount) + BigInt(additional);
    if (!Number.isSafeInteger(Number(subtotal)) || !Number.isSafeInteger(Number(total)) || total < BigInt(0)) {
      throw Error('Total penjualan tidak valid');
    }

    const number = '3D-' + Date.now().toString(36).toUpperCase() + '-' + randomBytes(3).toString('hex').toUpperCase();
    const sale = await client.sale.create({
      data: {
        number, date: saleDate, customer_name: str(b.customer_name, 150), customer_contact: str(b.customer_contact, 80),
        subtotal, discount: BigInt(discount), additional_cost: BigInt(additional), total,
        payment_method, payment_status, order_status, notes: str(b.notes, 2000), items: { createMany: { data: items } },
      },
      include: detail,
    });
    return result(sale, 201);
  });
}

async function updateSale(r: NextRequest, saleId: bigint, userId: bigint) {
  const b = await body(r);
  const fields = (Object.keys(statusFields) as (keyof typeof statusFields)[]).filter(field => field in b);
  if (!fields.length || fields.some(field => !statusFields[field].includes(String(b[field])))) throw Error('Status tidak valid');

  return transaction(async client => {
    const [old] = await client.$queryRaw<Record<keyof typeof statusFields, string>[]>`
      SELECT payment_status,order_status FROM sales WHERE id=${saleId} FOR UPDATE
    `;
    if (!old) return bad('Penjualan tidak ditemukan', 404);
    const [{ updated_at }] = await client.$queryRaw<{ updated_at: string }[]>`
      SELECT to_char(statement_timestamp() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS') AS updated_at
    `;
    const statuses = Object.fromEntries(fields.map(field => [field, String(b[field])]));
    const changes = fields.filter(field => old[field] !== statuses[field]).map(field => ({
      user_id: userId, field, old_value: old[field], new_value: statuses[field],
    }));
    const sale = await client.sale.update({
      where: { id: saleId },
      data: {
        ...statuses, updated_at,
        ...(changes.length ? { status_audit: { createMany: { data: changes } } } : {}),
      },
      include: detail,
    });
    return result(sale);
  });
}

export async function handleSales(r: NextRequest, sub: string | undefined, method: string, user: { id: number; username: string }) {
  if (method === 'GET') {
    if (sub) {
      const where = { id: BigInt(id(sub)) };
      const sale = await transaction(client => client.sale.findUnique({ where, include: detail }), 'snapshot');
      return sale ? result(sale) : bad('Penjualan tidak ditemukan', 404);
    }
    const { from, to } = period(r);
    return result(await database().sale.findMany({
      where: { date: { gte: from, lte: to } }, orderBy: [{ date: 'desc' }, { id: 'desc' }], take: 500,
    }));
  }
  if (method === 'POST') return createSale(r);
  if (method === 'PATCH' && sub) return updateSale(r, BigInt(id(sub)), BigInt(user.id));
  return bad('Metode tidak diizinkan', 405);
}
