import { NextRequest, NextResponse } from 'next/server';
import { safeInteger, transaction } from './db';
import type { TransactionClient } from './db';
import type { Prisma } from './generated/prisma/client';
import { bad, noStore, period, result } from './http';

async function report(r:NextRequest, client:TransactionClient) {
  const {from,to}=period(r);
  const status=r.nextUrl.searchParams.get('status') || 'all';
  if(!['all','new','processing','completed','cancelled'].includes(status)) throw Error('Filter status tidak valid');
  const dateRange = { gte: from, lte: to };
  const where: Prisma.SaleWhereInput = {
    date: dateRange,
    order_status: status === 'all' ? { not: 'cancelled' } : status,
  };
  const sales = await client.sale.findMany({ where, orderBy: [{ date: 'desc' }, { id: 'desc' }] });
  const activeSales=sales.filter(s=>s.order_status!=='cancelled');
  // Expenses use their own date. A linked expense for a cancelled sale is excluded from profit.
  const withRelations = await client.expense.findMany({
    where: { date: dateRange },
    orderBy: [{ date: 'desc' }, { id: 'desc' }],
    include: { category: { select: { name: true } }, sale: { select: { order_status: true } } },
  });
  const recordedExpenses = withRelations.map(({ category, sale, ...expense }) => ({
    ...expense, category_name: category?.name ?? null, sale_order_status: sale?.order_status ?? null,
  }));
  const expenses = recordedExpenses
    .filter((e) => e.sale_id === null || (e.sale_order_status !== null && e.sale_order_status !== 'cancelled'))
    .map(({ sale_order_status, category_name, ...expense }) => expense);
  const [filamentStock] = await client.$queryRaw<{ material_count: bigint; in_stock: bigint }[]>`
    SELECT COUNT(*) AS material_count,
      COUNT(CASE WHEN stock_grams > 0 THEN 1 END) AS in_stock
    FROM materials
  `;
  const items = activeSales.length ? await client.saleItem.findMany({ where: { sale: where }, orderBy: { id: 'asc' } }) : [];
  const revenue=activeSales.reduce((n,s)=>n+s.total,BigInt(0));
  const paidSalesTotal = activeSales.filter(sale => sale.payment_status === 'paid').reduce((sum, sale) => sum + sale.total, BigInt(0));
  const productionCost=items.reduce((n,i)=>n+i.unit_cost*i.quantity,BigInt(0));
  const expenseTotal=expenses.filter(e=>!e.included_in_item_cost).reduce((n,e)=>n+e.amount,BigInt(0));
  const byProduct=new Map<string,{product_id:bigint|null;name:string;quantity:number;revenue:number}>();
  for(const i of items) { const key=String(i.product_id || i.product_name), old=byProduct.get(key)||{product_id:i.product_id,name:i.product_name,quantity:0,revenue:0}; old.quantity=safeInteger(BigInt(old.quantity)+i.quantity);old.revenue=safeInteger(BigInt(old.revenue)+i.subtotal);byProduct.set(key,old); }
  const daily=new Map<string,number>();
  for(const s of activeSales) daily.set(s.date,safeInteger(BigInt(daily.get(s.date)??0)+s.total));
  const dailySales=[...daily].map(([date,revenue])=>({date,revenue})).sort((a,b)=>a.date.localeCompare(b.date));
  const monthly=new Map<string,number>();
  for(const row of dailySales) monthly.set(row.date.slice(0,7),safeInteger(BigInt(monthly.get(row.date.slice(0,7))??0)+BigInt(row.revenue)));
  const weekly=new Map<string,number>();
  for(const row of dailySales) { const d=new Date(row.date+'T00:00:00Z');const weekday=(d.getUTCDay()+6)%7;d.setUTCDate(d.getUTCDate()-weekday);const week=d.toISOString().slice(0,10);weekly.set(week,safeInteger(BigInt(weekly.get(week)??0)+BigInt(row.revenue))); }
  return {from,to,status,revenue:safeInteger(revenue),transaction_count:activeSales.length,production_cost:safeInteger(productionCost),expense_total:safeInteger(expenseTotal),estimated_profit:safeInteger(revenue-productionCost-expenseTotal),expense_period_basis:'expense_date',sales_period_basis:'sale_date',expense_rule:'Expenses marked included_in_item_cost or linked to cancelled sales are excluded from profit.',top_products:[...byProduct.values()].sort((a,b)=>b.quantity-a.quantity).slice(0,10),daily_sales:dailySales,weekly_sales:[...weekly].map(([week_start,revenue])=>({week_start,revenue})).sort((a,b)=>a.week_start.localeCompare(b.week_start)),monthly_sales:[...monthly].map(([month,revenue])=>({month,revenue})),recent_sales:sales.slice(0,10),sales,expenses,recorded_expenses:recordedExpenses,paid_sales_total:safeInteger(paidSalesTotal),filament_stock:filamentStock};
}

function salesCsv(data:Awaited<ReturnType<typeof report>>) {
  const header='Nomor,Tanggal,Pelanggan,Subtotal,Diskon,Biaya Tambahan,Total,Metode Pembayaran,Status Pembayaran,Status Pesanan';
  const csv=(v:unknown)=>{
    const value=String(v??'');
    const safe=/^\s*[=+\-@]/.test(value)?"'"+value:value;
    return '"'+safe.replaceAll('"','""')+'"';
  };
  const rows=data.sales.map(s=>[s.number,s.date,s.customer_name,s.subtotal,s.discount,s.additional_cost,s.total,s.payment_method,s.payment_status,s.order_status].map(csv).join(','));
  return new NextResponse('\uFEFF'+[header,...rows].join('\r\n'),{headers:{...noStore,'content-type':'text/csv; charset=utf-8','content-disposition':'attachment; filename="laporan-penjualan.csv"'}});
}

export async function handleReports(r:NextRequest, sub:string|undefined, method:string) {
  if(method!=='GET') return bad('Metode tidak diizinkan',405);
  const data=await transaction(query => report(r, query), 'snapshot');
  if(sub==='summary') return result(data);
  if(sub==='sales.csv') return salesCsv(data);
  return bad('Endpoint tidak ditemukan',404);
}
