import { NextRequest } from 'next/server';
import { database, transaction } from './db';
import { bad, body, result, str } from './http';

export async function handleSettings(r:NextRequest, method:string) {
  if (method === 'GET') {
    const rows = await database().setting.findMany({
      where: { NOT: { key: { startsWith: 'login:', mode: 'insensitive' } } },
    });
    return result(Object.fromEntries(rows.map(({ key, value }) => [key, value])));
  }
  if (method === 'PUT') {
    const b = await body(r);
    await transaction(async client => {
      for (const key of ['business_name', 'currency', 'timezone', 'invoice_prefix']) {
        if (key in b) {
          const value = str(b[key], 200);
          await client.setting.upsert({ where: { key }, create: { key, value }, update: { value } });
        }
      }
    });
    return result({ok:true});
  }
  return bad('Endpoint tidak ditemukan',404);
}
