import { NextRequest } from 'next/server';
import { newSession, verifyPassword } from './auth';
import { bad, body, get, result, run, str } from './http';

export async function handleLogin(r: NextRequest) {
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
