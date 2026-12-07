/* eslint-disable @typescript-eslint/no-explicit-any */
import type { NextRequest } from "next/server";

const BACKEND_URL =
  process.env.KEP_API ||
  process.env.NEXT_PUBLIC_BACKEND_API ||
  "https://zero13calcados-lojaweb-backend.onrender.com";

export async function forwardRequest(
  request: NextRequest,
  path: string,
  overriddenBody?: string,
): Promise<Response> {
  // ✅ Tratar requisições OPTIONS (preflight CORS)
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods":
          "GET, POST, PUT, PATCH, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Access-Control-Max-Age": "3600",
      },
    });
  }
  if (!BACKEND_URL) {
    console.error("❌ KEP_API não configurada no .env");
    return new Response(
      JSON.stringify({ error: "Backend URL not configured" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  // Garante que a baseUrl NÃO termine com barra
  const baseUrl = BACKEND_URL.endsWith("/")
    ? BACKEND_URL.slice(0, -1)
    : BACKEND_URL;

  // Garante que o path SEMPRE comece com barra
  const cleanPath = path.startsWith("/") ? path : `/${path}`;

  // Encaminha a query string da requisição original
  const searchParams = request.nextUrl.searchParams;
  const queryString = searchParams.toString();
  const url = `${baseUrl}${cleanPath}${queryString ? `?${queryString}` : ""}`;
  // Diagnostic: log incoming content headers for troubleshooting large uploads
  try {
    const incomingCT = request.headers.get('content-type') || request.headers.get('Content-Type') || undefined;
    const incomingCL = request.headers.get('content-length') || request.headers.get('Content-Length') || undefined;
    if (incomingCT || incomingCL) {
    }
  } catch (err) {
    // ignore logging errors
  }
  

    if (overriddenBody) {
    // body overridden for proxy
  }

  try {
    const headers = new Headers(request.headers);

    // Limpeza de headers que podem causar conflitos no fetch do servidor
    headers.delete("host");
    headers.delete("connection");
    headers.delete("content-length");
    headers.delete("cookie");

    // ⚠️ Remover headers específicos do navegador que podem causar erro 500
    // Estes headers são adicionados automaticamente pelo navegador e podem confundir o backend
    headers.delete("origin");
    headers.delete("referer");
    headers.delete("sec-fetch-site");
    headers.delete("sec-fetch-mode");
    headers.delete("sec-fetch-dest");
    headers.delete("sec-ch-ua");
    headers.delete("sec-ch-ua-mobile");
    headers.delete("sec-ch-ua-platform");
    headers.delete("upgrade-insecure-requests");

    // Preserve incoming Content-Type when present. For non-GET/HEAD requests,
    // if incoming Content-Type is multipart/form-data we must forward the
    // raw bytes (arrayBuffer) to the backend so it can parse the boundary.
    const incomingContentType = request.headers.get('content-type') || request.headers.get('Content-Type') || undefined;
    if (request.method !== "GET" && request.method !== "HEAD") {
      if (incomingContentType) {
        // keep the incoming content-type (e.g. multipart/form-data; boundary=...)
        headers.set('Content-Type', incomingContentType);
      } else if (!headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }
    } else {
      // Em requisições GET/HEAD garantir que o backend retorne JSON
      headers.delete("content-type");
      if (!headers.has("accept")) {
        headers.set("Accept", "application/json");
      }
    }
    // Log dos headers
    // headers prepared for forwarding

    const options: RequestInit = {
      method: request.method,
      headers,
      cache: "no-store",
    };

    // Lógica para evitar o erro "Body already read" do Next.js
    if (overriddenBody) {
      options.body = overriddenBody;
    } else if (
      request.method !== "GET" &&
      request.method !== "HEAD" &&
      !request.bodyUsed
    ) {
      // If multipart form-data, prefer streaming the request body to avoid
      // buffering large uploads in memory which can cause failures or OOMs
      // and may hit platform limits. Fall back to arrayBuffer if stream not
      // available.
      if (incomingContentType && incomingContentType.includes('multipart/form-data')) {
        try {
          const bodyStream = (request as any).body;
          if (bodyStream) {
            // Forward the ReadableStream directly and enable duplex for
            // Node fetch to allow streaming.
            (options as any).body = bodyStream;
            (options as any).duplex = 'half';
          } else {
            // Fallback for runtimes that don't expose body stream
            const arrayBuf = await request.arrayBuffer();
            const buf = Buffer.from(arrayBuf);
            options.body = buf;
            const size = (buf && typeof (buf as any).byteLength === 'number') ? (buf as any).byteLength : 'unknown';
          }
        } catch (err: any) {
          console.error('[PROXY] error while preparing multipart body:', err?.message || err);
          // As a last resort, try reading text
          const bodyText = await request.text();
          if (bodyText) options.body = bodyText;
        }
      } else {
        const bodyText = await request.text();
        if (bodyText) options.body = bodyText;
      }
    }

    // sending request to backend

    // Aumentar timeout para 60 segundos para requisições lentas do backend
    // Backend no Render pode ter cold starts e responder lentamente
    const response = await fetch(url, {
      ...options,
      signal: AbortSignal.timeout(60000),
    });

    const responseData = await response.text();

    // If backend returned 204 No Content, forward 204 without body to avoid Invalid response status errors
    if (response.status === 204) {
      return new Response(null, { status: 204 });
    }

    // response received from backend

    // Se o backend retornou HTML em vez de JSON (erro genérico), converter para JSON
    let finalResponseData = responseData;
    if (responseData.includes("<!DOCTYPE") || responseData.includes("<html")) {
  // backend returned HTML instead of JSON

      // Tentar extrair informações do HTML de erro
      const errorMatch = responseData.match(/<pre[^>]*>([^<]+)<\/pre>/);
      const errorDetails = errorMatch ? errorMatch[1] : "Erro desconhecido";

      finalResponseData = JSON.stringify({
        error: "Erro interno do servidor backend",
        status: response.status,
        statusText: response.statusText,
        details: `${errorDetails} (${response.status})`,
        timestamp: new Date().toISOString(),
      });
    } else if (!responseData || responseData === "") {
      // Se a resposta está vazia, retornar erro
  // backend returned empty response
      finalResponseData = JSON.stringify({
        error: "Resposta vazia do backend",
        status: response.status,
        statusText: response.statusText,
        timestamp: new Date().toISOString(),
      });
    } else {
      // Tentar parsear como JSON para validar
      try {
        JSON.parse(responseData);
        // Se parseou com sucesso, manter como está
        finalResponseData = responseData;
      } catch {
        // response not valid JSON
        finalResponseData = JSON.stringify({
          error: "Resposta do backend não é JSON válido",
          status: response.status,
          statusText: response.statusText,
          rawData: responseData.substring(0, 200),
          timestamp: new Date().toISOString(),
        });
      }
    }

    // Retornar os headers originais do backend
    const responseHeaders = new Headers();
    responseHeaders.set("Content-Type", "application/json");

    return new Response(finalResponseData, {
      status: response.status,
      headers: responseHeaders,
    });
  } catch (error: any) {
    console.error(`❌ [PROXY ERROR]: ${error.message} para URL: ${url}`);
    console.error(`🔧 [PROXY ERROR] Detalhes:`, error);

    const isFetchError =
      error.message.includes("fetch failed") ||
      error.message.includes("Failed to fetch") ||
      error.name === "TypeError" ||
      error.code === "ECONNREFUSED";

    return new Response(
      JSON.stringify({
        error: isFetchError
          ? "Erro de conexão com o backend"
          : "Erro interno no servidor proxy",
        details: error.message,
        targetUrl: url,
        timestamp: new Date().toISOString(),
      }),
      {
        status: 502,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}
