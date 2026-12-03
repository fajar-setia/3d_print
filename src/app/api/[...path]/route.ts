import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { db } from '@/lib/backend/db';
import type { SQLInputValue } from 'node:sqlite';
import { currentUser, newSession, tokenHash, verifyPassword } from '@/lib/backend/auth';

export const runtime = 'nodejs';
type Obj = Record<string, unknown>;
const noStore = {'Cache-Control':'no-store, private'};
const bad = (message:string,status=400) => NextResponse.json({error:message},{status,headers:noStore});
const str = (v:unknown,max=500) => typeof v==='string' ? v.trim().slice(0,max) : '';
const id = (v:unknown) => Number.isSafeInteger(Number(v)) && Number(v)>0 ? Number(v) : 0;
const money = (v:unknown) => typeof v==='number' && Number.isSafeInteger(v) && v>=0 ? v : null;
const date = (v:unknown) => {
  if (typeof v!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const [year,month,day]=v.split('-').map(Number);
  const leap=year%4===0 && (year%100!==0 || year%400===0);
  const days=[31,leap?29:28,31,30,31,30,31,31,30,31,30,31];
  return year>0 && month>=1 && month<=12 && day>=1 && day<=days[month-1] ? v : null;
};
const flag = (v:unknown) => v===false || v===0 ? 0 : 1;
const get = (sql:string,...args:unknown[]) => db.prepare(sql).get(...args as SQLInputValue[]);
const all = (sql:string,...args:unknown[]) => db.prepare(sql).all(...args as SQLInputValue[]);
const run = (sql:string,...args:unknown[]) => db.prepare(sql).run(...args as SQLInputValue[]);
const MAX_BODY_BYTES = 64 * 1024;
const body = async (r:NextRequest):Promise<Obj> => {
  if (!r.headers.get('content-type')?.toLowerCase().startsWith('application/json')) throw Error('Content-Type harus application/json');
  const reader=r.body?.getReader();
  if (!reader) throw Error('JSON object required');
  const chunks:Uint8Array[]=[];
  let size=0;
  while (true) {
    const {done,value}=await reader.read();
    if (done) break;
    size+=value.byteLength;
    if (size>MAX_BODY_BYTES) { await reader.cancel(); throw Error('Request terlalu besar'); }
    chunks.push(value);
  }
  const x=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks)));
  if (!x || typeof x!=='object' || Array.isArray(x)) throw Error('JSON object required');
  return x;
};
const result = (data:unknown,status=200) => NextResponse.json(data,{status,headers:noStore});
const originOkay = (r:NextRequest) => {
  const origin=r.headers.get('origin');
  if (r.headers.get('sec-fetch-site')==='cross-site') return false;
  if (!origin) return true;
  try { return new URL(origin).host===r.headers.get('host'); } catch { return false; }
};
const categories = new Set(['categories','products','materials','expense-categories','expenses','sales']);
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
    return {name,brand:str(b.brand,100),color:str(b.color,100),unit:str(b.unit,30)||'gram',price_per_kg,notes};
  }
  if (type==='expenses') {
    const amount=money(b.amount), d=date(b.date);
    if (!d || !str(b.description) || amount===null) throw Error('Tanggal, deskripsi, dan nominal pengeluaran wajib valid');
    const category_id=b.category_id ? id(b.category_id):null, sale_id=b.sale_id?id(b.sale_id):null, product_id=b.product_id?id(b.product_id):null;
    if(category_id && !get('SELECT id FROM expense_categories WHERE id=?',category_id)) throw Error('Kategori biaya tidak ditemukan');
    if(sale_id && !get('SELECT id FROM sales WHERE id=?',sale_id)) throw Error('Penjualan tidak ditemukan');
    if(product_id && !get('SELECT id FROM products WHERE id=?',product_id)) throw Error('Produk tidak ditemukan');
    return {date:d,category_id,description:str(b.description,2000),amount,sale_id,product_id,included_in_item_cost:b.included_in_item_cost===true?1:0,notes};
  }
  throw Error('Jenis data tidak dikenal');
};
const save = (table:string,v:Record<string,unknown>,recordId?:number) => {
  const keys=Object.keys(v), params=keys.map(k=>v[k]);
  if(recordId) run(`UPDATE ${table} SET ${keys.map(k=>k+'=?').join(',')} WHERE id=?`,...params,recordId);
  else recordId=Number(run(`INSERT INTO ${table} (${keys.join(',')}) VALUES (${keys.map(()=>'?').join(',')})`,...params).lastInsertRowid);
  return get(`SELECT * FROM ${table} WHERE id=?`,recordId);
};
const saleDetail = (saleId:number) => {
  const sale=get('SELECT * FROM sales WHERE id=?',saleId);
  return sale ? {...sale,items:all('SELECT * FROM sale_items WHERE sale_id=? ORDER BY id',saleId),status_audit:all('SELECT id,field,old_value,new_value,changed_at FROM sale_status_audit WHERE sale_id=? ORDER BY id DESC',saleId)} : null;
};
const period = (r:NextRequest) => {
  const rawFrom=r.nextUrl.searchParams.get('from'), rawTo=r.nextUrl.searchParams.get('to');
  const from=rawFrom===null ? '0000-01-01' : date(rawFrom);
  const to=rawTo===null ? '9999-12-31' : date(rawTo);
  if(!from || !to) throw Error('Tanggal periode tidak valid');
  if(from>to) throw Error('Rentang tanggal tidak valid');
  return {from,to};
};
function report(r:NextRequest) {
  const {from,to}=period(r);
  const status=r.nextUrl.searchParams.get('status') || 'all';
  if(!['all','new','processing','completed','cancelled'].includes(status)) throw Error('Filter status tidak valid');
  const sales=all("SELECT * FROM sales WHERE date>=? AND date<=? AND ((?='all' AND order_status!='cancelled') OR order_status=?) ORDER BY date DESC,id DESC",from,to,status,status) as Obj[];
  const activeSales=sales.filter(s=>s.order_status!=='cancelled');
  // Expenses use their own date. A linked expense for a cancelled sale is excluded from profit.
  const expenses=all("SELECT e.* FROM expenses e LEFT JOIN sales s ON s.id=e.sale_id WHERE e.date>=? AND e.date<=? AND (e.sale_id IS NULL OR s.order_status!='cancelled') ORDER BY e.date DESC,e.id DESC",from,to) as Obj[];
  const saleIds=activeSales.map(s=>Number(s.id));
  const items=saleIds.length ? all(`SELECT si.* FROM sale_items si WHERE si.sale_id IN (${saleIds.map(()=>'?').join(',')})`,...saleIds) as Obj[] : [];
  const revenue=activeSales.reduce((n,s)=>n+Number(s.total),0);
  const productionCost=items.reduce((n,i)=>n+Number(i.unit_cost)*Number(i.quantity),0);
  const expenseTotal=expenses.filter(e=>!e.included_in_item_cost).reduce((n,e)=>n+Number(e.amount),0);
  const byProduct=new Map<string,{product_id:number|null;name:string;quantity:number;revenue:number}>();
  for(const i of items) { const key=String(i.product_id || i.product_name), old=byProduct.get(key)||{product_id:i.product_id as number|null,name:String(i.product_name),quantity:0,revenue:0}; old.quantity+=Number(i.quantity);old.revenue+=Number(i.subtotal);byProduct.set(key,old); }
  const daily=new Map<string,number>();
  for(const s of activeSales) daily.set(String(s.date),(daily.get(String(s.date))||0)+Number(s.total));
  const dailySales=[...daily].map(([date,revenue])=>({date,revenue})).sort((a,b)=>a.date.localeCompare(b.date));
  const monthly=new Map<string,number>();
  for(const row of dailySales) monthly.set(row.date.slice(0,7),(monthly.get(row.date.slice(0,7))||0)+row.revenue);
  const weekly=new Map<string,number>();
  for(const row of dailySales) { const d=new Date(row.date+'T00:00:00Z');const weekday=(d.getUTCDay()+6)%7;d.setUTCDate(d.getUTCDate()-weekday);const week=d.toISOString().slice(0,10);weekly.set(week,(weekly.get(week)||0)+row.revenue); }
  return {from,to,status,revenue,transaction_count:activeSales.length,production_cost:productionCost,expense_total:expenseTotal,estimated_profit:revenue-productionCost-expenseTotal,expense_period_basis:'expense_date',sales_period_basis:'sale_date',expense_rule:'Expenses marked included_in_item_cost or linked to cancelled sales are excluded from profit.',top_products:[...byProduct.values()].sort((a,b)=>b.quantity-a.quantity).slice(0,10),daily_sales:dailySales,weekly_sales:[...weekly].map(([week_start,revenue])=>({week_start,revenue})).sort((a,b)=>a.week_start.localeCompare(b.week_start)),monthly_sales:[...monthly].map(([month,revenue])=>({month,revenue})),recent_sales:sales.slice(0,10),sales,expenses};
}
async function handle(r:NextRequest,{params}:{params:Promise<{path:string[]}>}) {
  try {
    const path=(await params).path, [section,sub,third]=path, method=r.method;
    if(method!=='GET' && !originOkay(r)) return bad('Origin tidak diizinkan',403);
    if(section==='auth' && sub==='login' && method==='POST') {
      const b=await body(r), username=str(b.username,100), password=typeof b.password==='string'?b.password:'';
      const user=get('SELECT id,username,password_hash FROM users WHERE username=?',username) as {id:number;username:string;password_hash:string}|undefined;
      // Per-username bucket works even when forwarded IP headers cannot be trusted.
      const key='login:'+username.toLowerCase();
      const readAttempts=(bucket:string) => {
        const row=get('SELECT value FROM settings WHERE key=?',bucket) as {value:string}|undefined;
        return row ? JSON.parse(row.value) as {count:number;until:number} : {count:0,until:0};
      };
      const attempts=readAttempts(key);
      if (attempts.until>Date.now() && attempts.count>=5) return bad('Terlalu banyak percobaan. Coba lagi nanti.',429);
      if(!user || !verifyPassword(password,user.password_hash)) {
        const count=attempts.until>Date.now()?attempts.count+1:1;
        run('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',key,JSON.stringify({count,until:Date.now()+15*60000}));
        return bad('Nama pengguna atau kata sandi salah',401);
      }
      run('DELETE FROM settings WHERE key=?',key);
      const token=newSession(user.id), res=result({user:{id:user.id,username:user.username}});
      res.cookies.set('session',token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:7*86400});
      return res;
    }
    const user=await currentUser();
    if(!user) return bad('Silakan masuk',401);
    if(section==='auth') {
      if(sub==='me' && method==='GET') return result({user});
      if(sub==='logout' && method==='POST') {
        const token=r.cookies.get('session')?.value;
        if(token) run('DELETE FROM sessions WHERE token_hash=?',tokenHash(token));
        const res=result({ok:true});res.cookies.delete('session');return res;
      }
    }
    if(section==='reports') {
      if(method!=='GET') return bad('Metode tidak diizinkan',405);
      const data=report(r);
      if(sub==='summary') return result(data);
      if(sub==='sales.csv') {
        const header='Nomor,Tanggal,Pelanggan,Subtotal,Diskon,Biaya Tambahan,Total,Metode Pembayaran,Status Pembayaran,Status Pesanan';
        const csv=(v:unknown)=>{
          const value=String(v??'');
          const safe=/^\s*[=+\-@]/.test(value)?"'"+value:value;
          return '"'+safe.replaceAll('"','""')+'"';
        };
        const rows=data.sales.map(s=>[s.number,s.date,s.customer_name,s.subtotal,s.discount,s.additional_cost,s.total,s.payment_method,s.payment_status,s.order_status].map(csv).join(','));
        return new NextResponse('\uFEFF'+[header,...rows].join('\r\n'),{headers:{...noStore,'content-type':'text/csv; charset=utf-8','content-disposition':'attachment; filename="laporan-penjualan.csv"'}});
      }
    }
    if(section==='settings') {
      if(method==='GET') return result(Object.fromEntries((all("SELECT key,value FROM settings WHERE key NOT LIKE 'login:%'") as {key:string;value:string}[]).map(x=>[x.key,x.value])));
      if(method==='PUT') { const b=await body(r);for(const key of ['business_name','currency','timezone','invoice_prefix']) if(key in b) run('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',key,str(b[key],200));return result({ok:true}); }
    }
    if(!categories.has(section)) return bad('Endpoint tidak ditemukan',404);
    if(section==='sales') {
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
  } catch(e) {
    const message=e instanceof Error?e.message:'Kesalahan server';
    if(message==='Request terlalu besar') return bad(message,413);
    if(message==='Content-Type harus application/json') return bad(message,415);
    if(message.includes('UNIQUE constraint')) return bad('Data dengan nilai unik ini sudah ada',409);
    if(message.includes('FOREIGN KEY')) return bad('Data sedang digunakan',409);
    if(message.includes('SQLITE')) { console.error('Database request failed');return bad('Kesalahan database',500); }
    return bad(message,400);
  }
}
export {handle as GET,handle as POST,handle as PUT,handle as PATCH,handle as DELETE};
