import { NextResponse, type NextRequest } from 'next/server';
import { EXCLUDE_COOKIE, EXCLUDE_SECONDS } from '@/lib/traffic/exclusion';
import { getDb } from '@/lib/db';
import { isOwner } from '@/lib/auth/owner';
import { SESSION_COOKIE, findSessionWithUser } from '@/lib/auth/session';


export async function GET(request: NextRequest) {
    const sessionId = request.cookies.get(SESSION_COOKIE)?.value;
    if (!sessionId) {
        return NextResponse.json({ user: null });
    }

    try {
        const db = getDb();
        const result = await findSessionWithUser(db, sessionId);
        const response = NextResponse.json({
            user: result
                ? {
                    id: result.user.id,
                    login: result.user.github_login ?? '',
                    name: result.user.name,
                    avatar_url: result.user.avatar_url,
                    isOwner: isOwner(result.user),
                }
                : null,
        });
        if (isOwner(result?.user) && request.cookies.get(EXCLUDE_COOKIE)?.value !== '1') {
            response.cookies.set(EXCLUDE_COOKIE, '1', {
                maxAge: EXCLUDE_SECONDS, path: '/', sameSite: 'lax', secure: request.nextUrl.protocol === 'https:',
            });
        }
        response.headers.set('Cache-Control', 'private, no-store');
        return response;
    } catch (error) {
        console.error('/api/auth/me failed', error);
        return NextResponse.json({ user: null });
    }
}
