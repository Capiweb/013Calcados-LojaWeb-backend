import { useState } from "react";

interface LoginRequest {
  email: string;
  senha: string; // Mudar de password para senha
}

interface Address {
  id: string;
  rua: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
  criadoEm: string;
}

interface FavoritoProduto {
  produtoId?: string;
  id?: string;
}

interface User {
  id: string;
  nome: string;
  email: string;
  papel: string;
  enderecos: Address[];
  favoritosProdutos?: FavoritoProduto[];
}

interface LoginResponse {
  token: string;
  user: User;
}

interface UseLoginReturn {
  loading: boolean;
  error: string | null;
  login: (credentials: LoginRequest) => Promise<LoginResponse | null>;
}

export function useLogin(): UseLoginReturn {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loginUser = async (
    credentials: LoginRequest,
  ): Promise<LoginResponse | null> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(credentials), // Agora já está no formato correto
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("❌ Erro completo da API:", errorData);

        const errorMessage =
          errorData.message ||
          errorData.error ||
          errorData.details ||
          `Falha no login (${response.status}). Verifique suas credenciais.`;

        setError(errorMessage);
        setLoading(false);
        return null;
      }

      const data = await response.json();
      if (!data.token || !data.user) {
        throw new Error("Resposta inválida da API - token ou user ausente");
      }

      // Garantir que user tem todos os campos necessários
      const user = {
        ...data.user,
        id: data.user.id || data.user.email || "user-" + Date.now(),
        papel: data.user.papel || "USUARIO",
      } as User;

  // Armazenar dados no localStorage (minimizado)
  // Não persistimos `userRole` nem `userId` por questões de segurança/privacidade.
  localStorage.setItem("authToken", data.token);
  localStorage.setItem("userName", user.nome);
  localStorage.setItem("userEmail", user.email);

      if (user.enderecos && user.enderecos.length > 0) {
        localStorage.setItem("userAddresses", JSON.stringify(user.enderecos));
      }

      // Salvar favoritos se existirem
      if (user.favoritosProdutos && Array.isArray(user.favoritosProdutos)) {
        const favoriteIds = user.favoritosProdutos
          .map((fav: FavoritoProduto) => fav.produtoId || fav.id || "")
          .filter(Boolean);
        localStorage.setItem("favorite_products", JSON.stringify(favoriteIds));
      } else {
        localStorage.setItem("favorite_products", JSON.stringify([]));
      }

      setLoading(false);
      return { token: data.token, user };
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro desconhecido ao fazer login";
      console.error("❌ Erro ao fazer login:", errorMessage);
      setError(errorMessage);
      setLoading(false);
      return null;
    }
  };

  return {
    loading,
    error,
    login: loginUser,
  };
}
