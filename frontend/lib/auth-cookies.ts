/**
 * Utilitários para gerenciar localStorage de autenticação
 * Usados em login, registro e logout
 */

export interface AuthData {
  authToken: string;
  userId: string;
  userName: string;
  userEmail: string;
}

/**
 * Salva dados de autenticação no localStorage
 * @param authData - Dados de autenticação
 */
export function setAuthData(authData: Partial<AuthData>): void {
  if (typeof window === "undefined") return;

  if (authData.authToken) localStorage.setItem("authToken", authData.authToken);
  if (authData.userId) localStorage.setItem("userId", authData.userId);
  if (authData.userName) localStorage.setItem("userName", authData.userName);
  if (authData.userEmail) localStorage.setItem("userEmail", authData.userEmail);
}

/**
 * Obtém todos os dados de autenticação do localStorage
 * @returns Objeto com dados de autenticação ou null
 */
export function getAuthData(): AuthData | null {
  if (typeof window === "undefined") return null;

  const authToken = localStorage.getItem("authToken");
  const userId = localStorage.getItem("userId");
  const userName = localStorage.getItem("userName");
  const userEmail = localStorage.getItem("userEmail");

  if (!authToken || !userId) {
    return null;
  }

  return {
    authToken,
    userId,
    userName: userName || "Usuário",
    userEmail: userEmail || "",
  };
}

/**
 * Remove todos os dados de autenticação do localStorage
 * Usado durante logout
 */
export function clearAuthData(): void {
  if (typeof window === "undefined") return;

  localStorage.removeItem("authToken");
  localStorage.removeItem("userId");
  localStorage.removeItem("userName");
  localStorage.removeItem("userEmail");
}

/**
 * Verifica se o usuário está autenticado
 * @returns true se existem dados de autenticação válidos
 */
export function isAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  return !!localStorage.getItem("authToken");
}
