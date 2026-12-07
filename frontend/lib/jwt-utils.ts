/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Utilitários para trabalhar com JWT tokens
 */

export interface DecodedToken {
  id?: string;
  userId?: string;
  email?: string;
  [key: string]: any;
}

/**
 * Decodifica um JWT token e extrai o payload
 * @param token - Token JWT
 * @returns Payload decodificado ou null se inválido
 */
export function decodeJWT(token: string): DecodedToken | null {
  try {
    // JWT format: header.payload.signature
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    // Decodificar o payload (segunda parte)
    const payload = parts[1];
    const decoded = JSON.parse(atob(payload));

    return decoded;
  } catch (error) {
    console.error("[decodeJWT] Erro ao decodificar token:", error);
    return null;
  }
}

/**
 * Extrai o userId de um JWT token
 * @param token - Token JWT
 * @returns userId ou null se não encontrado
 */
export function extractUserIdFromToken(token: string): string | null {
  const decoded = decodeJWT(token);
  if (!decoded) return null;

  // Tenta várias chaves comuns para user ID
  return decoded.id || decoded.userId || decoded.sub || null;
}

/**
 * Verifica se um token JWT está expirado
 * @param token - Token JWT
 * @returns true se expirado ou inválido, false caso contrário
 */
export function isTokenExpired(token: string): boolean {
  const decoded = decodeJWT(token);
  if (!decoded || !decoded.exp) return true;

  // exp está em segundos, Date.now() em milissegundos
  const currentTime = Math.floor(Date.now() / 1000);
  return decoded.exp < currentTime;
}

export function decodeToken(token: string) {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}
