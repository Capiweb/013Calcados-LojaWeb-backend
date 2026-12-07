import { NextResponse, NextRequest } from 'next/server';

export async function POST(request: NextRequest, { params }: { params: Promise<{ productId: string; variacaoId: string }> }) {
  try {
    const { productId, variacaoId } = (await params) as { productId: string; variacaoId: string };

    if (!productId || !variacaoId) {
      return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
    }

    const authHeader = request.headers.get('authorization') || request.headers.get('Authorization');
    if (!authHeader) {
      return NextResponse.json({ error: 'Missing Authorization header' }, { status: 401 });
    }

    const backendBase = process.env.NEXT_PUBLIC_BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_API || '';
    const backendOrigin = backendBase ? (backendBase.endsWith('/') ? backendBase.slice(0, -1) : backendBase) : `http://localhost:3000`;

    const url = `${backendOrigin}/api/products/admin/${productId}/variacoes/${variacaoId}/decrement-stock`;

    // Read incoming body as text and forward it (if any)
    let body: string | undefined;
    try {
      body = await request.text();
    } catch (e) {
      body = undefined;
    }

    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: authHeader,
        Accept: 'application/json',
        'Content-Type': request.headers.get('content-type') || 'application/json',
      },
      body: body && body.length > 0 ? body : undefined,
    });

    const text = await resp.text();
    try {
      const json = text ? JSON.parse(text) : {};
      return NextResponse.json(json, { status: resp.status });
    } catch (e) {
      return new Response(text || '', { status: resp.status, headers: { 'Content-Type': 'text/plain' } });
    }
  } catch (err: any) {
    console.error('decrement-stock proxy error:', err?.message || err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
