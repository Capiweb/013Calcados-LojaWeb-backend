import { NextResponse } from 'next/server';

const backendUrl = process.env.KEP_API || process.env.NEXT_PUBLIC_API_URL || '';

export async function POST(request: Request) {
  try {
    // Request is a form-data multipart stream; stream it to the backend without buffering
    const auth = request.headers.get('authorization') || request.headers.get('Authorization');

    const incomingContentType = request.headers.get('content-type') || request.headers.get('Content-Type') || undefined;
    const headers: any = { ...(auth ? { Authorization: auth } : {}) };
    if (incomingContentType) headers['Content-Type'] = incomingContentType;

    // Avoid reading full body into memory. Use the request body (ReadableStream) directly.
    // When forwarding a ReadableStream body to fetch (undici / Node fetch), the
    // `duplex: 'half'` option is required so the body can be streamed.
    // Cast to any because TypeScript's RequestInit type may not include duplex.
    const resp = await fetch(`${backendUrl}/api/products`, {
      method: 'POST',
      headers,
      // Node/Fetch accepts a ReadableStream; cast to any to satisfy TS in this environment
      body: (request as any).body || undefined,
      // @ts-ignore allow duplex for streaming
      duplex: 'half',
    } as any);

    const text = await resp.text();
    return new NextResponse(text, { status: resp.status });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || String(err) }, { status: 500 });
  }
}
