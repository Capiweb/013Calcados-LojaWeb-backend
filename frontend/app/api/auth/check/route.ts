import { NextRequest, NextResponse } from "next/server";

/**
 * Rota privada para verificar se o usuário está autenticado
 * GET /api/auth/check
 *
 * Respostas:
 * - 200: Usuário autenticado, retorna dados do usuário
 * - 401: Não autenticado, deve fazer login
 */

export async function GET(request: NextRequest) {
  try {
    // Obter token do header Authorization
    const authToken = request.headers.get("authorization");

    if (!authToken) {
      console.warn("Sem token de autenticacao");
      return NextResponse.json(
        {
          authenticated: false,
          error: "Não autenticado",
          message: "Token não fornecido",
          code: "NO_TOKEN",
        },
        { status: 401 },
      );
    }

    // Chamar backend para validar token
    const backendUrl = process.env.KEP_API;

    const response = await fetch(`${backendUrl}/api/auth/check`, {
      method: "GET",
      headers: {
        Authorization: authToken,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      console.warn("Token inválido ou expirado");

      if (response.status === 401 || response.status === 403) {
        return NextResponse.json(
          {
            authenticated: false,
            error: "Token inválido ou expirado",
            message: "Faça login novamente",
            code: "INVALID_TOKEN",
          },
          { status: 401 },
        );
      }

      throw new Error(`Backend error: ${response.status}`);
    }

    // Usuário autenticado
    const userData = await response.json();
    return NextResponse.json(
      {
        authenticated: true,
        user: userData,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Erro ao verificar autenticacao:", error);

    return NextResponse.json(
      {
        authenticated: false,
        error: "Erro ao verificar autenticação",
        message: "Ocorreu um erro no servidor",
        code: "INTERNAL_ERROR",
      },
      { status: 500 },
    );
  }
}
