import { NextRequest } from 'next/server';
import { tokenHash, currentUser } from '@/lib/backend/auth';
import { bad, errorResponse, originOkay, result, run } from '@/lib/backend/http';
import { handleLogin } from '@/lib/backend/login';
import { handleReports } from '@/lib/backend/reports';
import { handleMaterialStock } from '@/lib/backend/material-stock';
import { handleSettings } from '@/lib/backend/settings';
import { handleSales } from '@/lib/backend/sales';
import { handleEntity, isEntitySection } from '@/lib/backend/entities';

export const runtime = 'nodejs';

async function handle(r: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  try {
    const path = (await params).path, [section, sub] = path, method = r.method;
    if (method !== 'GET' && !originOkay(r)) return bad('Origin tidak diizinkan', 403);
    if (section === 'auth' && sub === 'login' && method === 'POST') return await handleLogin(r);
    const user = await currentUser();
    if (!user) return bad('Silakan masuk', 401);
    if (section === 'auth') {
      if (sub === 'me' && method === 'GET') return result({ user });
      if (sub === 'logout' && method === 'POST') {
        const token = r.cookies.get('session')?.value;
        if (token) run('DELETE FROM sessions WHERE token_hash=?', tokenHash(token));
        const res = result({ ok: true }); res.cookies.delete('session'); return res;
      }
    }
    if (section === 'reports') return handleReports(r, sub, method);
    if (section === 'material-stock') return await handleMaterialStock(r, sub, method);
    if (section === 'settings') return await handleSettings(r, method);
    if (!isEntitySection(section)) return bad('Endpoint tidak ditemukan', 404);
    if (section === 'sales') return await handleSales(r, sub, method, user);
    return await handleEntity(section, sub, method, r);
  } catch (e) {
    return errorResponse(e);
  }
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
