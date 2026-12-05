import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { database, safeInteger } from './db';
import type { TransactionClient } from './db';

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
}
export function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash || hash.length !== 128) return false;
  return timingSafeEqual(scryptSync(password, salt, 64), Buffer.from(hash, 'hex'));
}
export function tokenHash(token: string) { return createHash('sha256').update(token).digest('hex'); }
export async function currentUser() {
  const token = (await cookies()).get('session')?.value;
  if (!token) return null;
  const session = await database().session.findUnique({
    where: { token_hash: tokenHash(token), expires_at: { gt: BigInt(Date.now()) } },
    select: { user: { select: { id: true, username: true } } },
  });
  return session ? { ...session.user, id: safeInteger(session.user.id) } : null;
}
export async function newSession(userId: bigint, client: TransactionClient) {
  const token = randomBytes(32).toString('hex');
  await client.session.create({
    data: { token_hash: tokenHash(token), user_id: userId, expires_at: BigInt(Date.now() + 7 * 86400000) },
  });
  return token;
}

export async function endSession(token: string) {
  await database().session.deleteMany({ where: { token_hash: tokenHash(token) } });
}
