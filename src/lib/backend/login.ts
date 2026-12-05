import { NextRequest } from 'next/server';
import { newSession, verifyPassword } from './auth';
import { transaction } from './db';
import { bad, body, result, str } from './http';

export async function handleLogin(r: NextRequest) {
  const b=await body(r), username=str(b.username,100), password=typeof b.password==='string'?b.password:'';
  // Per-username bucket works even when forwarded IP headers cannot be trusted.
  const key='login:'+username.toLowerCase();
  return transaction(async client => {
    await client.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${key}, 0))`;
    const row = await client.setting.findUnique({ where: { key } });
    const attempts = row ? JSON.parse(row.value) as { count: number; until: number } : { count: 0, until: 0 };
    if (attempts.until > Date.now() && attempts.count >= 5) return bad('Terlalu banyak percobaan. Coba lagi nanti.',429);

    const user = await client.user.findUnique({ where: { username } });
    if (!user || !verifyPassword(password, user.password_hash)) {
      const count = attempts.until > Date.now() ? attempts.count + 1 : 1;
      const value = JSON.stringify({ count, until: Date.now() + 15 * 60000 });
      await client.setting.upsert({ where: { key }, create: { key, value }, update: { value } });
      return bad('Nama pengguna atau kata sandi salah',401);
    }

    await client.setting.deleteMany({ where: { key } });
    const token = await newSession(user.id, client);
    const res = result({ user: { id: user.id, username: user.username } });
    res.cookies.set('session',token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:7*86400});
    return res;
  });
}
