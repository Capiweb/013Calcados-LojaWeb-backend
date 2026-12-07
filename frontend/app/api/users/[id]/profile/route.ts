import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: userId } = await params;
  // ✅ Verificar autenticação
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json(
      { error: "Não autenticado", message: "Bearer token necessário" },
      { status: 401 },
    );
  }

  const token = authHeader.substring(7);

  try {
    // ✅ Decodificar token JWT
    const parts = token.split(".");
    if (parts.length !== 3) throw new Error("Token inválido");

    const payload = parts[1];
    const decoded = JSON.parse(atob(payload));

    // ✅ Tentar buscar do backend
    try {
      // Conforme documentação: GET /api/users/{id}/profile
      const backendUrl = process.env.KEP_API;

      if (!backendUrl) {
        throw new Error("Backend URL não configurada");
      }

      const profileUrl = `${backendUrl}/api/users/${userId}/profile`;
      const backendResponse = await fetch(profileUrl, {
        headers: {
          Authorization: authHeader,
          "Content-Type": "application/json",
        },
      });

      if (backendResponse.ok) {
        const data = await backendResponse.json();
        // Normalizar para garantir que `pedidos` sempre exista como array
        try {
          if (!data || typeof data !== "object") {
            return NextResponse.json({ pedidos: [] });
          }
          if (!Array.isArray((data as any).pedidos)) {
            (data as any).pedidos = [];
          }
        } catch (e) {
          // Em caso de formato inesperado, retornar fallback com pedidos vazio
          return NextResponse.json({ pedidos: [] });
        }
        return NextResponse.json(data);
      }
    } catch (err) {
    }

    // ✅ Fallback: Retornar dados do token
    return NextResponse.json({
      id: decoded.id,
      nome: decoded.nome || decoded.name || "Usuário",
      email: decoded.email,
      papel: decoded.papel || decoded.role || "USUARIO",
      criadoEm: new Date().toISOString(),
      atualizadoEm: new Date().toISOString(),
      enderecos: [],
      pedidos: [],
      carrinho: {
        id: decoded.id + "_cart",
        usuarioId: decoded.id,
        itens: [],
        criadoEm: new Date().toISOString(),
        atualizadoEm: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("❌ Erro:", error);
    return NextResponse.json(
      {
        error: "Token inválido",
        message:
          error instanceof Error ? error.message : "Erro ao processar token",
      },
      { status: 401 },
    );
  }
}
