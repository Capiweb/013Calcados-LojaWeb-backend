/**
 * Serviço para gerenciar usuários
 * Integração com a API backend
 */

import { Endereco, UserProfile } from "@/types/use";

// All fetches use relative URLs so the browser resolves to the current origin (no hardcoded domain)

interface UpdatePerfilRequest {
  nome: string;
  email: string;
}

interface CreateEnderecoRequest {
  rua: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
}

/**
 * Busca perfil completo do usuário
 */
export async function getUsuarioPerfil(userId: string): Promise<UserProfile> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("authToken") : null;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`/api/users/${userId}/profile`, {
    headers,
  });

  if (!response.ok) {
    throw new Error("Erro ao buscar perfil");
  }

  return response.json();
}

/**
 * Atualiza dados do perfil do usuário
 */
export async function updateUsuarioPerfil(
  userId: string,
  data: UpdatePerfilRequest,
): Promise<UserProfile> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("authToken") : null;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`/api/users/${userId}`, {
    method: "PUT",
    headers,
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Erro ao atualizar perfil");
  }

  return response.json();
}

/**
 * Cria um novo endereço para o usuário
 */
export async function createEndereco(
  userId: string,
  data: CreateEnderecoRequest,
): Promise<Endereco> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("authToken") : null;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`/api/users/${userId}/enderecos`, {
    method: "POST",
    headers,
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Erro ao criar endereço");
  }

  return response.json();
}

/**
 * Atualiza um endereço existente
 */
export async function updateEndereco(
  userId: string,
  enderecoId: string,
  data: CreateEnderecoRequest,
): Promise<Endereco> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("authToken") : null;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(
    `/api/users/${userId}/enderecos/${enderecoId}`,
    {
      method: "PUT",
      headers,
      body: JSON.stringify(data),
    },
  );

  if (!response.ok) {
    throw new Error("Erro ao atualizar endereço");
  }

  return response.json();
}

/**
 * Deleta um endereço
 */
export async function deleteEndereco(
  userId: string,
  enderecoId: string,
): Promise<void> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("authToken") : null;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(
    `/api/users/${userId}/enderecos/${enderecoId}`,
    {
      method: "DELETE",
      headers,
    },
  );

  if (!response.ok) {
    throw new Error("Erro ao deletar endereço");
  }
}
