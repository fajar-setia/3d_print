import { NextRequest, NextResponse } from 'next/server';
import { all, bad, get, noStore, period, result } from './http';
import type { Obj } from './http';

function report(r:NextRequest) {
  const {from,to}=period(r);
  const status=r.nextUrl.searchParams.get('status') || 'all';
  if(!['all','new','processing','completed','cancelled'].includes(status)) throw Error('Filter status tidak valid');
  const sales=all("SELECT * FROM sales WHERE date>=? AND date<=? AND ((?='all' AND order_status!='cancelled') OR order_status=?) ORDER BY date DESC,id DESC",from,to,status,status) as Obj[];
  const activeSales=sales.filter(s=>s.order_status!=='cancelled');
  // Expenses use their own date. A linked expense for a cancelled sale is excluded from profit.
  const recordedExpenses = all(`
    SELECT e.*, ec.name AS category_name, s.order_status AS sale_order_status
    FROM expenses e
    LEFT JOIN sales s ON s.id = e.sale_id
    LEFT JOIN expense_categories ec ON ec.id = e.category_id
    WHERE e.date >= ? AND e.date <= ?
    ORDER BY e.date DESC, e.id DESC
  `, from, to) as Obj[];
  const expenses = recordedExpenses
    .filter((e) => e.sale_id === null || (e.sale_order_status !== null && e.sale_order_status !== 'cancelled'))
    .map(({ sale_order_status, category_name, ...expense }) => expense);
  const filamentStock = get(`
    SELECT COUNT(*) AS material_count,
      COUNT(CASE WHEN stock_grams > 0 THEN 1 END) AS in_stock
    FROM materials
  `);
  const saleIds=activeSales.map(s=>Number(s.id));
  const items=saleIds.length ? all(`SELECT si.* FROM sale_items si WHERE si.sale_id IN (${saleIds.map(()=>'?').join(',')})`,...saleIds) as Obj[] : [];
  const revenue=activeSales.reduce((n,s)=>n+Number(s.total),0);
  const paidSalesTotal = activeSales.filter((sale) => sale.payment_status === 'paid').reduce((sum, sale) => sum + Number(sale.total), 0);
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
  return {from,to,status,revenue,transaction_count:activeSales.length,production_cost:productionCost,expense_total:expenseTotal,estimated_profit:revenue-productionCost-expenseTotal,expense_period_basis:'expense_date',sales_period_basis:'sale_date',expense_rule:'Expenses marked included_in_item_cost or linked to cancelled sales are excluded from profit.',top_products:[...byProduct.values()].sort((a,b)=>b.quantity-a.quantity).slice(0,10),daily_sales:dailySales,weekly_sales:[...weekly].map(([week_start,revenue])=>({week_start,revenue})).sort((a,b)=>a.week_start.localeCompare(b.week_start)),monthly_sales:[...monthly].map(([month,revenue])=>({month,revenue})),recent_sales:sales.slice(0,10),sales,expenses,recorded_expenses:recordedExpenses,paid_sales_total:paidSalesTotal,filament_stock:filamentStock};
}

function salesCsv(data:ReturnType<typeof report>) {
  const header='Nomor,Tanggal,Pelanggan,Subtotal,Diskon,Biaya Tambahan,Total,Metode Pembayaran,Status Pembayaran,Status Pesanan';
  const csv=(v:unknown)=>{
    const value=String(v??'');
    const safe=/^\s*[=+\-@]/.test(value)?"'"+value:value;
    return '"'+safe.replaceAll('"','""')+'"';
  };
  const rows=data.sales.map(s=>[s.number,s.date,s.customer_name,s.subtotal,s.discount,s.additional_cost,s.total,s.payment_method,s.payment_status,s.order_status].map(csv).join(','));
  return new NextResponse('\uFEFF'+[header,...rows].join('\r\n'),{headers:{...noStore,'content-type':'text/csv; charset=utf-8','content-disposition':'attachment; filename="laporan-penjualan.csv"'}});
}

export function handleReports(r:NextRequest, sub:string|undefined, method:string) {
  if(method!=='GET') return bad('Metode tidak diizinkan',405);
  const data=report(r);
  if(sub==='summary') return result(data);
  if(sub==='sales.csv') return salesCsv(data);
  return bad('Endpoint tidak ditemukan',404);
}
