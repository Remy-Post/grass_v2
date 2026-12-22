import { revalidateTag } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { isAuthenticated, getAdminToken } from '@/lib/admin-auth';
import { SITE_CONTENT_TAG } from '@/lib/site-content';

const API_BASE = process.env.API_BASE_URL ?? 'http://localhost:3001';

export async function PUT(req: NextRequest): Promise<NextResponse> {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const token = await getAdminToken();
  const body = await req.text();
  const res = await fetch(`${API_BASE}/api/admin/settings`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body,
  });
  if (res.ok) revalidateTag(SITE_CONTENT_TAG);
  return new NextResponse(await res.text(), {
    status: res.status,
    headers: { 'Content-Type': res.headers.get('Content-Type') ?? 'application/json' },
  });
}
