import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ message: "Nao autenticado" }, { status: 401 });
    }

    const token = authHeader.substring("Bearer ".length);
    const backendUrl = process.env.KEP_API;
    if (!backendUrl) {
      return NextResponse.json(
        { message: "Configuracao nao encontrada" },
        { status: 500 },
      );
    }

    const response = await fetch(backendUrl + "/api/enderecos", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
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
    return NextResponse.json({ message: "Erro interno" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ message: "Nao autenticado" }, { status: 401 });
    }

    const token = authHeader.substring("Bearer ".length);
    const body = await request.json();
    const backendUrl = process.env.KEP_API;

    if (!backendUrl) {
      return NextResponse.json(
        { message: "Configuracao nao encontrada" },
        { status: 500 },
      );
    }

    const response = await fetch(backendUrl + "/api/enderecos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
      },
      body: JSON.stringify(body),
    });

    const responseData = await response.text();
    if (!response.ok) {
      try {
        const errorData = JSON.parse(responseData);
        return NextResponse.json(
          { message: errorData.message || "Erro ao criar" },
          { status: response.status },
        );
      } catch {
        return NextResponse.json(
          { message: "Erro ao criar" },
          { status: response.status },
        );
      }
    }

    const data = JSON.parse(responseData);
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: "Erro interno" }, { status: 500 });
  }
}
