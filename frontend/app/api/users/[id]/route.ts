import { NextRequest, NextResponse } from "next/server";

interface UpdateUserRequest {
  nome?: string;
  email?: string;
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    // Verificar autenticação
    const authToken = request.headers.get("authorization");
    if (!authToken) {
      return NextResponse.json(
        {
          error: "Não autenticado",
          message: "Token de autenticação não fornecido",
          code: "UNAUTHORIZED",
        },
        { status: 401 },
      );
    }

    // Validar ID
    if (!id) {
      return NextResponse.json(
        {
          error: "ID do usuário não fornecido",
          message: "ID é obrigatório",
          code: "INVALID_ID",
        },
        { status: 400 },
      );
    }

    // Parse do body
    const body: UpdateUserRequest = await request.json();

    // Validar dados obrigatórios
    if (!body.nome && !body.email) {
      return NextResponse.json(
        {
          error: "Dados insuficientes",
          message: "Forneça pelo menos nome ou email para atualizar",
          code: "INVALID_REQUEST",
        },
        { status: 400 },
      );
    }

    // Validar formato de email se fornecido
    if (body.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(body.email)) {
        return NextResponse.json(
          {
            error: "Email inválido",
            message: "Forneça um email válido",
            code: "INVALID_EMAIL",
          },
          { status: 400 },
        );
      }
    }

    // Validar nome se fornecido
    if (body.nome && body.nome.trim().length < 2) {
      return NextResponse.json(
        {
          error: "Nome inválido",
          message: "Nome deve ter pelo menos 2 caracteres",
          code: "INVALID_NAME",
        },
        { status: 400 },
      );
    }

    // Chamar API backend para atualizar usuário
    const backendUrl = process.env.KEP_API;
    const updateUrl = `${backendUrl}/api/users/${id}`;
    const response = await fetch(updateUrl, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: authToken,
      },
      body: JSON.stringify({
        nome: body.nome,
        email: body.email,
      }),
    });

    // Verificar resposta do backend
    if (response.status === 404) {
      return NextResponse.json(
        {
          error: "Usuário não encontrado",
          message: "O usuário solicitado não existe",
          code: "USER_NOT_FOUND",
        },
        { status: 404 },
      );
    }

    if (response.status === 401) {
      return NextResponse.json(
        {
          error: "Não autenticado",
          message: "Token inválido ou expirado",
          code: "UNAUTHORIZED",
        },
        { status: 401 },
      );
    }

    if (response.status === 400) {
      const errorData = await response.json();
      return NextResponse.json(
        {
          error: errorData.error || "Email já cadastrado",
          message: errorData.message || "Este email já está em uso",
          code: errorData.code || "EMAIL_IN_USE",
          preference_url: errorData.preference_url,
          preference_id: errorData.preference_id,
        },
        { status: 400 },
      );
    }

    if (!response.ok) {
      throw new Error(`Backend error: ${response.status}`);
    }

    // Parse resposta do backend
    const updatedUser = await response.json();

    // Retornar sucesso com dados do usuário atualizado
    return NextResponse.json(
      {
        id: updatedUser.id,
        nome: updatedUser.nome,
        email: updatedUser.email,
        papel: updatedUser.papel || "USUARIO",
        criadoEm: updatedUser.criadoEm,
        atualizadoEm: updatedUser.atualizadoEm,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Erro ao atualizar usuário:", error);

    return NextResponse.json(
      {
        error: "Erro interno do servidor",
        message: "Ocorreu um erro ao processar sua solicitação",
        code: "INTERNAL_SERVER_ERROR",
      },
      { status: 500 },
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const authToken = request.headers.get("authorization");
    if (!authToken) {
      console.error("❌ Sem autenticação");
      return NextResponse.json(
        {
          error: "Não autenticado",
          message: "Token de autenticação não fornecido",
          code: "UNAUTHORIZED",
        },
        { status: 401 },
      );
    }

    if (!id || id.trim() === "") {
      console.error("❌ ID inválido:", id);
      return NextResponse.json(
        {
          error: "ID do usuário não fornecido",
          message: "ID é obrigatório",
          code: "INVALID_ID",
        },
        { status: 400 },
      );
    }

    const idTrimmed = id.trim();
    const backendUrl = process.env.KEP_API;
    // Conforme documentação: GET /api/users/users/{id} para dados básicos
    const userUrl = `${backendUrl}/api/users/${idTrimmed}`;
    const response = await fetch(userUrl, {
      method: "GET",
      headers: {
        Authorization: authToken,
      },
    });

    if (response.status === 404) {
      console.warn(`⚠️ Usuário não encontrado (ID: ${idTrimmed})`);
      return NextResponse.json(
        {
          error: "Usuário não encontrado",
          message: `O usuário com ID "${idTrimmed}" não existe`,
          code: "USER_NOT_FOUND",
          requestedId: idTrimmed,
        },
        { status: 404 },
      );
    }

    if (response.status === 401) {
      console.warn("⚠️ Token inválido no backend");
      return NextResponse.json(
        {
          error: "Não autenticado",
          message: "Token inválido ou expirado",
          code: "UNAUTHORIZED",
        },
        { status: 401 },
      );
    }

    if (!response.ok) {
      console.error(`❌ Backend error: ${response.status}`);
      throw new Error(`Backend error: ${response.status}`);
    }

    const userData = await response.json();
    return NextResponse.json(userData, { status: 200 });
  } catch (error) {
    console.error("💥 Erro ao buscar usuário:", {
      erro: error,
      mensagem: error instanceof Error ? error.message : "Desconhecido",
    });

    return NextResponse.json(
      {
        error: "Erro interno do servidor",
        message: "Ocorreu um erro ao processar sua solicitação",
        code: "INTERNAL_SERVER_ERROR",
      },
      { status: 500 },
    );
  }
}
