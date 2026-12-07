import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ message: "Nao autenticado" }, { status: 401 });
    }

    const token = authHeader.substring("Bearer ".length);
    const backendUrl = process.env.KEP_API;
    const { id } = await params;

    if (!backendUrl) {
      return NextResponse.json(
        { message: "Configuracao nao encontrada" },
        { status: 500 },
      );
    }

    const response = await fetch(`${backendUrl}/api/enderecos/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const responseData = await response.text();
    if (!response.ok) {
      try {
        const errorData = JSON.parse(responseData);
        return NextResponse.json(
          { message: errorData.message || "Erro ao buscar" },
          { status: response.status },
        );
      } catch {
        return NextResponse.json(
          { message: "Erro ao buscar" },
          { status: response.status },
        );
      }
    }

    const data = JSON.parse(responseData);
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("❌ Erro ao buscar endereço:", error);
    return NextResponse.json(
      {
        error: "Erro interno do servidor backend",
        status: 500,
        statusText: "Internal Server Error",
        details: error instanceof Error ? error.message : "Erro desconhecido",
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ message: "Nao autenticado" }, { status: 401 });
    }

    const token = authHeader.substring("Bearer ".length);
    const body = await request.json();
    const backendUrl = process.env.KEP_API;
    const { id } = await params;

    if (!backendUrl) {
      return NextResponse.json(
        { message: "Configuracao nao encontrada" },
        { status: 500 },
      );
    }

    const response = await fetch(`${backendUrl}/api/enderecos/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    const responseData = await response.text();
    if (!response.ok) {
      console.error(`❌ Backend error ${response.status}:`, responseData);
      try {
        const errorData = JSON.parse(responseData);
        return NextResponse.json(
          { message: errorData.message || "Erro ao atualizar" },
          { status: response.status },
        );
      } catch {
        return NextResponse.json(
          { message: "Erro ao atualizar" },
          { status: response.status },
        );
      }
    }

    const data = JSON.parse(responseData);
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("❌ Erro ao atualizar endereço:", error);
    return NextResponse.json(
      {
        error: "Erro interno do servidor backend",
        status: 500,
        statusText: "Internal Server Error",
        details: error instanceof Error ? error.message : "Erro desconhecido",
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ message: "Nao autenticado" }, { status: 401 });
    }

    const token = authHeader.substring("Bearer ".length);
    const backendUrl = process.env.KEP_API;
    const { id } = await params;

    if (!backendUrl) {
      return NextResponse.json(
        { message: "Configuracao nao encontrada" },
        { status: 500 },
      );
    }

    const response = await fetch(`${backendUrl}/api/enderecos/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const responseData = await response.text();
    if (!response.ok) {
      console.error(`❌ Backend error ${response.status}:`, responseData);
      try {
        const errorData = JSON.parse(responseData);
        return NextResponse.json(
          { message: errorData.message || "Erro ao deletar" },
          { status: response.status },
        );
      } catch {
        return NextResponse.json(
          { message: "Erro ao deletar" },
          { status: response.status },
        );
      }
    }

    // DELETE pode retornar vazio (204) ou com dados (200)
    let data = null;
    if (responseData) {
      try {
        data = JSON.parse(responseData);
      } catch {
        // Resposta vazia é normal para DELETE
      }
    }

    return NextResponse.json(
      data || { message: "Endereço deletado com sucesso" },
      { status: 200 },
    );
  } catch (error) {
    console.error("❌ Erro ao deletar endereço:", error);
    return NextResponse.json(
      {
        error: "Erro interno do servidor backend",
        status: 500,
        statusText: "Internal Server Error",
        details: error instanceof Error ? error.message : "Erro desconhecido",
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}
