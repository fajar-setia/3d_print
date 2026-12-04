import { NextRequest } from 'next/server';
import { all, bad, body, date, flag, get, id, money, result, run, str } from './http';
import type { Obj } from './http';

export const entitySections = new Set(['categories','products','materials','expense-categories','expenses','sales']);
export const isEntitySection = (section: string) => entitySections.has(section);

const values = (type:string,b:Obj) => {
  const name=str(b.name,150), desc=str(b.description,2000), notes=str(b.notes,2000);
  if (type==='categories') { if (!name) throw Error('Nama kategori wajib diisi'); return {name,description:desc,active:flag(b.active)}; }
  if (type==='expense-categories') { if (!name) throw Error('Nama kategori biaya wajib diisi'); return {name,active:flag(b.active)}; }
  if (type==='products') {
    const price=money(b.price), cost=money(b.production_cost ?? 0);
    if (!name || price===null || cost===null) throw Error('Nama dan nominal produk tidak valid');
    const category_id=b.category_id ? id(b.category_id) : null;
    if (category_id && !get('SELECT id FROM categories WHERE id=?',category_id)) throw Error('Kategori tidak ditemukan');
    return {name,sku:str(b.sku,80)||null,category_id,description:desc,image_url:str(b.image_url,1000)||null,price,production_cost:cost,active:flag(b.active),notes};
  }
  if (type==='materials') {
    const price_per_kg=money(b.price_per_kg ?? 0);
    if (!name || price_per_kg===null) throw Error('Nama dan harga material tidak valid');
    return {name,brand:str(b.brand,100),color:str(b.color,100),...(Object.hasOwn(b,'unit') ? {unit:str(b.unit,30)||'gram'} : {}),price_per_kg,notes};
  }
  if (type==='expenses') {
    const amount=money(b.amount), d=date(b.date);
    if (!d || !str(b.description) || amount===null) throw Error('Tanggal, deskripsi, dan nominal pengeluaran wajib valid');
    const category_id=b.category_id ? id(b.category_id):null, sale_id=b.sale_id?id(b.sale_id):null, product_id=b.product_id?id(b.product_id):null;
    if(category_id && !get('SELECT id FROM expense_categories WHERE id=?',category_id)) throw Error('Kategori biaya tidak ditemukan');
    if(sale_id && !get('SELECT id FROM sales WHERE id=?',sale_id)) throw Error('Penjualan tidak ditemukan');
    if(product_id && !get('SELECT id FROM products WHERE id=?',product_id)) throw Error('Produk tidak ditemukan');
    const image_url = str(b.image_url, 1000) || null;
    if (image_url && !/^\/api\/product-image\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(image_url)) {
      throw Error('Foto bukti pengeluaran tidak valid');
    }
    return {date:d,category_id,description:str(b.description,2000),amount,sale_id,product_id,included_in_item_cost:b.included_in_item_cost===true?1:0,notes,...(Object.hasOwn(b,'image_url') ? {image_url} : {})};
  }
  throw Error('Jenis data tidak dikenal');
};

const save = (table:string,v:Record<string,unknown>,recordId?:number) => {
  const keys=Object.keys(v), params=keys.map(k=>v[k]);
  if(recordId) run(`UPDATE ${table} SET ${keys.map(k=>k+'=?').join(',')} WHERE id=?`,...params,recordId);
  else recordId=Number(run(`INSERT INTO ${table} (${keys.join(',')}) VALUES (${keys.map(()=>'?').join(',')})`,...params).lastInsertRowid);
  return get(`SELECT * FROM ${table} WHERE id=?`,recordId);
};

export async function handleEntity(section:string, sub:string|undefined, method:string, r:NextRequest) {
  if(method==='GET') {
    if(sub) { const row=get(`SELECT * FROM "${section.replaceAll('-','_')}" WHERE id=?`,id(sub));return row?result(row):bad('Data tidak ditemukan',404); }
    const table=section.replaceAll('-','_'), q=str(r.nextUrl.searchParams.get('q'),100);
    if(q && ['products','categories','materials'].includes(section)) return result(all(`SELECT * FROM ${table} WHERE name LIKE ? ORDER BY id DESC LIMIT 500`,'%'+q+'%'));
    return result(all(`SELECT * FROM ${table} ORDER BY id DESC LIMIT 500`));
  }
  if(method==='POST' || method==='PUT') {
    if(method==='PUT' && (!sub || !get(`SELECT id FROM ${section.replaceAll('-','_')} WHERE id=?`,id(sub)))) return bad('Data tidak ditemukan',404);
    const data=values(section,await body(r));
    return result(save(section.replaceAll('-','_'),data,method==='PUT'?id(sub):undefined),method==='POST'?201:200);
  }
  if(method==='DELETE' && sub) {
    const table=section.replaceAll('-','_'), recordId=id(sub);
    if(!get(`SELECT id FROM ${table} WHERE id=?`,recordId)) return bad('Data tidak ditemukan',404);
    if(['products','categories','expense-categories'].includes(section)) {
      run(`UPDATE ${table} SET active=0 WHERE id=?`,recordId);
    } else if(section==='expenses' || section==='materials') run(`DELETE FROM ${table} WHERE id=?`,recordId);
    else return bad('Penjualan hanya dapat dibatalkan',405);
    return result({ok:true});
  }
  return bad('Metode tidak diizinkan',405);
}
