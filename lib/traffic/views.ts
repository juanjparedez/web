import type { D1Database } from '@cloudflare/workers-types';
import { isOwner, type OwnerEnv } from '../auth/owner.ts';
import { excludedBrowser } from './exclusion.ts';
import { hmacHex, visitorId } from './identity.ts';
import type { TrafficFacts } from './classify.ts';

export async function internalVisit(db: D1Database, request: Request, env: OwnerEnv) {
  const cookies = request.headers.get('cookie') ?? '';
  if (excludedBrowser(cookies)) return true;
  const session = cookies.match(/(?:^|;\s*)hios_session=([^;]+)/)?.[1];
  if (!session) return false;
  const user = await db.prepare(`SELECT u.github_id FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.id = ? AND s.expires_at > ? LIMIT 1`)
    .bind(session, Math.floor(Date.now() / 1000)).first<{ github_id: number | null }>();
  return isOwner(user, env);
}

// Run the check and both writes in the same D1 batch. No persisted visitor-to-path mapping.
export async function viewStatements(db: D1Database, facts: TrafficFacts, context: {
  secret: string; day: string; ip: string; ua: string; country: string; timestamp: number;
}) {
  const { secret, day, ip, ua, country, timestamp } = context;
  const visitor = await visitorId(secret, day, ip, ua);
  const receipt = await hmacHex(secret, `view|${visitor}|${facts.locale}|${facts.path}`);
  const cutoff = timestamp - 30_000;
  return [
    db.prepare(`INSERT INTO filtered_pages (day, path, locale, country, referrer, views)
      SELECT ?, ?, ?, ?, ?, 1 WHERE NOT EXISTS
        (SELECT 1 FROM traffic_recent WHERE day = ? AND receipt = ? AND seen > ?)
      ON CONFLICT(day, path, locale, country, referrer) DO UPDATE SET views = views + 1`)
      .bind(day, facts.path, facts.locale, country, facts.referrer, day, receipt, cutoff),
    db.prepare(`INSERT INTO traffic_recent (day, receipt, seen) VALUES (?, ?, ?)
      ON CONFLICT(day, receipt) DO UPDATE SET seen = excluded.seen WHERE seen <= ?`)
      .bind(day, receipt, timestamp, cutoff),
    db.prepare('INSERT OR IGNORE INTO filtered_visitors (day, visitor) VALUES (?, ?)').bind(day, visitor),
  ];
}
