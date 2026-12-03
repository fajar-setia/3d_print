import { NextRequest } from 'next/server';
import { randomBytes } from 'node:crypto';
import { db } from './db';
import { all, bad, body, date, get, id, money, period, result, run, str } from './http';
import type { Obj } from './http';

export const saleDetail = (saleId:number) => {
  const sale=get('SELECT * FROM sales WHERE id=?',saleId);
  return sale ? {...sale,items:all('SELECT * FROM sale_items WHERE sale_id=? ORDER BY id',saleId),status_audit:all('SELECT id,field,old_value,new_value,changed_at FROM sale_status_audit WHERE sale_id=? ORDER BY id DESC',saleId)} : null;
};

export async function handleSales(r:NextRequest, sub:string|undefined, method:string, user:{id:number;username:string}) {
  if(method==='GET') {
    if(sub) { const sale=saleDetail(id(sub));return sale?result(sale):bad('Penjualan tidak ditemukan',404); }
    const {from,to}=period(r);
    return result(all('SELECT * FROM sales WHERE date>=? AND date<=? ORDER BY date DESC,id DESC LIMIT 500',from,to));
  }
  if(method==='POST') {
    const b=await body(r), d=date(b.date), raw=Array.isArray(b.items)?b.items:[];
    const discount=money(b.discount??0), additional=money(b.additional_cost??0);
    const pay=str(b.payment_method,30)||'cash', payStatus=str(b.payment_status,30)||'unpaid', status=str(b.order_status,30)||'new';
    if(!d || !raw.length || raw.length>100 || discount===null || additional===null || !['cash','transfer','ewallet','other'].includes(pay) || !['unpaid','partial','paid'].includes(payStatus) || !['new','processing','completed','cancelled'].includes(status)) throw Error('Data penjualan tidak valid');
    const items=raw.map((x:unknown)=>{
      if(!x || typeof x!=='object') throw Error('Item tidak valid');
      const it=x as Obj, productId=id(it.product_id), product=get('SELECT * FROM products WHERE id=? AND active=1',productId) as Obj|undefined;
      if(!product) throw Error('Produk aktif tidak ditemukan');
      const quantity=id(it.quantity), unit_price=money(it.unit_price??product.price), unit_cost=money(it.unit_cost??product.production_cost);
      if(!quantity || unit_price===null || unit_cost===null) throw Error('Jumlah atau harga item tidak valid');
      return {product_id:productId,product_name:product.name,sku:product.sku,quantity,unit_price,unit_cost,subtotal:quantity*unit_price};
    });
    const subtotal=items.reduce((n,i)=>n+i.subtotal,0), total=subtotal-discount+additional;
    if(!Number.isSafeInteger(subtotal) || !Number.isSafeInteger(total) || total<0) throw Error('Total penjualan tidak valid');
    db.exec('BEGIN IMMEDIATE');
    try {
      const number='3D-'+Date.now().toString(36).toUpperCase()+'-'+randomBytes(3).toString('hex').toUpperCase();
      const saleId=Number(run('INSERT INTO sales(number,date,customer_name,customer_contact,subtotal,discount,additional_cost,total,payment_method,payment_status,order_status,notes) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',number,d,str(b.customer_name,150),str(b.customer_contact,80),subtotal,discount,additional,total,pay,payStatus,status,str(b.notes,2000)).lastInsertRowid);
      for(const it of items) run('INSERT INTO sale_items(sale_id,product_id,product_name,sku,quantity,unit_price,unit_cost,subtotal) VALUES(?,?,?,?,?,?,?,?)',saleId,it.product_id,it.product_name,it.sku,it.quantity,it.unit_price,it.unit_cost,it.subtotal);
      db.exec('COMMIT');return result(saleDetail(saleId),201);
    } catch(e) { db.exec('ROLLBACK');throw e; }
  }
  if(method==='PATCH' && sub) {
    const saleId=id(sub), old=saleDetail(saleId);if(!old) return bad('Penjualan tidak ditemukan',404);
    const b=await body(r), allowed:Record<string,string[]>={payment_status:['unpaid','partial','paid'],order_status:['new','processing','completed','cancelled']};
    const entries=Object.entries(allowed).filter(([key])=>key in b);
    if(!entries.length || entries.some(([key,opts])=>!opts.includes(String(b[key])))) throw Error('Status tidak valid');
    db.exec('BEGIN IMMEDIATE');
    try {
      run(`UPDATE sales SET ${entries.map(([key])=>key+'=?').join(',')},updated_at=CURRENT_TIMESTAMP WHERE id=?`,...entries.map(([key])=>b[key]),saleId);
      for(const [field] of entries) {
        const previous=String((old as Obj)[field]);
        const next=String(b[field]);
        if(previous!==next) run('INSERT INTO sale_status_audit(sale_id,user_id,field,old_value,new_value) VALUES(?,?,?,?,?)',saleId,user.id,field,previous,next);
      }
      db.exec('COMMIT');
    } catch(e) { db.exec('ROLLBACK');throw e; }
    return result(saleDetail(saleId));
  }
  return bad('Metode tidak diizinkan',405);
}
