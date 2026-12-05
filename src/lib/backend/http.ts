import { NextRequest, NextResponse } from 'next/server';
import { DatabaseError, safeInteger } from './db';
import { Prisma } from './generated/prisma/client';

export type Obj = Record<string, unknown>;
export const noStore = {'Cache-Control':'no-store, private'};
export const bad = (message:string,status=400) => NextResponse.json({error:message},{status,headers:noStore});
export const result = (data:unknown,status=200) => new NextResponse(
  JSON.stringify(data, (_key, value) => typeof value === 'bigint' ? safeInteger(value) : value),
  { status, headers: { ...noStore, 'Content-Type': 'application/json' } },
);
export const str = (v:unknown,max=500) => typeof v==='string' ? v.trim().slice(0,max) : '';
export const id = (v:unknown) => Number.isSafeInteger(Number(v)) && Number(v)>0 ? Number(v) : 0;
export const money = (v:unknown) => typeof v==='number' && Number.isSafeInteger(v) && v>=0 ? v : null;
export const date = (v:unknown) => {
  if (typeof v!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const [year,month,day]=v.split('-').map(Number);
  const leap=year%4===0 && (year%100!==0 || year%400===0);
  const days=[31,leap?29:28,31,30,31,30,31,31,30,31,30,31];
  return year>0 && month>=1 && month<=12 && day>=1 && day<=days[month-1] ? v : null;
};
export const flag = (v:unknown) => v===false || v===0 ? 0 : 1;
const MAX_BODY_BYTES = 64 * 1024;
export const body = async (r:NextRequest):Promise<Obj> => {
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
export const originOkay = (r:NextRequest) => {
  const origin=r.headers.get('origin');
  if (r.headers.get('sec-fetch-site')==='cross-site') return false;
  if (!origin) return true;
  try { return new URL(origin).host===r.headers.get('host'); } catch { return false; }
};
export const period = (r:NextRequest) => {
  const rawFrom=r.nextUrl.searchParams.get('from'), rawTo=r.nextUrl.searchParams.get('to');
  const from=rawFrom===null ? '0000-01-01' : date(rawFrom);
  const to=rawTo===null ? '9999-12-31' : date(rawTo);
  if(!from || !to) throw Error('Tanggal periode tidak valid');
  if(from>to) throw Error('Rentang tanggal tidak valid');
  return {from,to};
};
export const errorResponse = (e:unknown) => {
  const message=e instanceof Error?e.message:'Kesalahan server';
  if(message==='Request terlalu besar') return bad(message,413);
  if(message==='Content-Type harus application/json') return bad(message,415);
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    if (e.code === 'P2002') return bad('Data dengan nilai unik ini sudah ada', 409);
    if (e.code === 'P2003') return bad('Data sedang digunakan', 409);
  }
  if (e instanceof DatabaseError ||
      e instanceof Prisma.PrismaClientKnownRequestError ||
      e instanceof Prisma.PrismaClientUnknownRequestError ||
      e instanceof Prisma.PrismaClientInitializationError ||
      e instanceof Prisma.PrismaClientRustPanicError ||
      e instanceof Prisma.PrismaClientValidationError) {
    console.error('Database request failed');
    return bad('Kesalahan database',500);
  }
  return bad(message,400);
};
