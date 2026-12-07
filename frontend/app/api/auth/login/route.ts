/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest } from "next/server";
import { forwardRequest } from "../../proxy";

export async function GET(request: NextRequest) {
  return forwardRequest(request, "/api/auth/login");
}

export async function OPTIONS(request: NextRequest) {
  return forwardRequest(request, "/api/auth/login");
}

export async function POST(request: NextRequest) {
  try {
    // 1. Captura o JSON enviado pelo frontend
    const body = await request.json();

    // Validar que email e senha/password foram fornecidos
    if (!body.email) {
      console.error("❌ Email não fornecido");
      return new Response(
        JSON.stringify({
          error: "Email é obrigatório",
          code: "MISSING_EMAIL",
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    if (!body.senha && !body.password) {
      console.error("❌ Senha não fornecida");
      return new Response(
        JSON.stringify({
          error: "Senha é obrigatória",
          code: "MISSING_PASSWORD",
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // 2. Mapeia os campos para o formato que o backend exige
    // Backend espera exatamente: { "email": "...", "senha": "..." }
    const backendBody = {
      email: body.email,
      senha: body.senha || body.password, // Aceita ambos, mas prioriza "senha"
    };

    // 3. Log para debug
    // 4. Envia para o proxy
    return forwardRequest(
      request,
      "/api/auth/login",
      JSON.stringify(backendBody),
    );
  } catch (error: any) {
    console.error("❌ Erro na rota de login:", error.message);
    return new Response(
      JSON.stringify({ error: "Erro ao processar dados de login" }),
      {
        status: 400,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}
