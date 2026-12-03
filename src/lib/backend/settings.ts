import { NextRequest } from 'next/server';
import { all, bad, body, result, run, str } from './http';

export async function handleSettings(r:NextRequest, method:string) {
  if(method==='GET') return result(Object.fromEntries((all("SELECT key,value FROM settings WHERE key NOT LIKE 'login:%'") as {key:string;value:string}[]).map(x=>[x.key,x.value])));
  if(method==='PUT') { const b=await body(r);for(const key of ['business_name','currency','timezone','invoice_prefix']) if(key in b) run('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',key,str(b[key],200));return result({ok:true}); }
  return bad('Endpoint tidak ditemukan',404);
}
