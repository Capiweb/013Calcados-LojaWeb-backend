/**
 * Utilitário para gerenciar armazenamento de tokens de autenticação
 */

interface AuthTokenData {
  token?: string;
  userId?: string;
  id?: string;
  userName?: string;
  nome?: string;
  email?: string;
  name?: string;
}

/**
 * ✅ Salva tokens de autenticação no localStorage
 * @param data - Dados de autenticação para salvar
 * @throws Erro se houver problema ao salvar
 */
export const saveAuthTokens = (data: AuthTokenData) => {
  try {
    // Verificar se localStorage está disponível
    if (typeof window === "undefined") {
      console.warn("localStorage não disponível no servidor");
      return;
    }

    // Salvar token (obrigatório)
    if (data.token) {
      localStorage.setItem("authToken", data.token);
    } else {
      console.warn("⚠️ Token não recebido do servidor");
    }

    // Salvar userId (obrigatório)
    const userId = data.userId || data.id;
    if (userId) {
      localStorage.setItem("userId", userId);
    } else {
      console.warn("⚠️ UserId não recebido do servidor");
    }

    // Salvar nome do usuário
    const userName = data.userName || data.nome || data.name || data.email;
    if (userName) {
      localStorage.setItem("userName", userName);
    }

    // Salvar email
    if (data.email) {
      localStorage.setItem("userEmail", data.email);
    }

    return true;
  } catch (error) {
    console.error("❌ Erro ao salvar tokens:", error);
    throw new Error("Erro ao salvar autenticação no localStorage");
  }
};

/**
 * ✅ Recupera tokens do localStorage
 */
export const getAuthTokens = () => {
  if (typeof window === "undefined") {
    return null;
  }

  return {
    token: localStorage.getItem("authToken"),
    userId: localStorage.getItem("userId"),
    userName: localStorage.getItem("userName"),
    userEmail: localStorage.getItem("userEmail"),
  };
};

/**
 * ✅ Limpa todos os tokens do localStorage (logout)
 */
export const clearAuthTokens = () => {
  try {
    if (typeof window === "undefined") {
      return;
    }

    localStorage.removeItem("authToken");
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("token");

    return true;
  } catch (error) {
    console.error("❌ Erro ao limpar tokens:", error);
    throw new Error("Erro ao limpar autenticação");
  }
};

/**
 * ✅ Verifica se o usuário está autenticado
 */
export const isAuthenticated = (): boolean => {
  if (typeof window === "undefined") {
    return false;
  }

  const token = localStorage.getItem("authToken");
  const userId = localStorage.getItem("userId");

  return !!token && !!userId;
};
