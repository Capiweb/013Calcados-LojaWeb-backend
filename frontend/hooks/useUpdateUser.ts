import { useState } from "react";

interface UpdateUserData {
  nome?: string;
  email?: string;
}

interface UpdateUserResponse {
  id: string;
  nome: string;
  email: string;
  papel: string;
  criadoEm: string;
  atualizadoEm: string;
}

interface UseUpdateUserReturn {
  loading: boolean;
  error: string | null;
  success: boolean;
  updateUser: (
    userId: string,
    data: UpdateUserData,
  ) => Promise<UpdateUserResponse | null>;
}

export function useUpdateUser(): UseUpdateUserReturn {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const updateUser = async (
    userId: string,
    data: UpdateUserData,
  ): Promise<UpdateUserResponse | null> => {
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // Obter token do localStorage
      const token = localStorage.getItem("authToken");

      if (!token) {
        throw new Error("Token de autenticação não encontrado");
      }

      // Validar dados
      if (!data.nome && !data.email) {
        throw new Error("Forneça pelo menos nome ou email para atualizar");
      }

      const response = await fetch(`/api/users/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error || `Erro ao atualizar usuário: ${response.status}`,
        );
      }

      const updatedUser: UpdateUserResponse = await response.json();

      setSuccess(true);
      setLoading(false);

      return updatedUser;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro desconhecido";
      setError(errorMessage);
      setLoading(false);
      return null;
    }
  };

  return {
    loading,
    error,
    success,
    updateUser,
  };
}
