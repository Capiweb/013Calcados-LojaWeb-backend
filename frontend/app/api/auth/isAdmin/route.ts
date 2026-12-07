import { NextResponse, NextRequest } from 'next/server';

// GET /api/auth/isAdmin
export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization') || request.headers.get('Authorization');
    if (!authHeader) {
      return NextResponse.json({ error: 'Missing Authorization header' }, { status: 401 });
    }

    // Prefer environment backend URL when available
    const backendBase = process.env.NEXT_PUBLIC_BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_API || '';
    const backendOrigin = backendBase ? (backendBase.endsWith('/') ? backendBase.slice(0, -1) : backendBase) : `http://localhost:3000`;

    const url = `${backendOrigin}/api/auth/isAdmin`;

    const resp = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: authHeader,
        Accept: 'application/json',
      },
    });

    const text = await resp.text();
    // Try to parse JSON; if not JSON, return as text
    try {
      const json = text ? JSON.parse(text) : {};
      return NextResponse.json(json, { status: resp.status });
    } catch (e) {
      return new Response(text || '', { status: resp.status, headers: { 'Content-Type': 'text/plain' } });
    }
  } catch (err: any) {
    console.error('isAdmin proxy error:', err?.message || err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
