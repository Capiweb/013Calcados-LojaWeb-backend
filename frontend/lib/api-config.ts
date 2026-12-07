/**
 * Configuração centralizada para chamadas de API
 * Garante consistência, segurança e validação em todo o projeto
 *
 * Princípios:
 * - Uma única fonte de verdade para URLs do backend
 * - Validação obrigatória de variáveis de ambiente
 * - Padrão de logging unificado
 * - Configurações de timeout e retry automático
 */

/**
 * Validação de variáveis de ambiente
 * Lança erro se variável não está configurada
 */
const validateEnv = (envVar: string | undefined, name: string): string => {
  if (!envVar || envVar.trim() === "") {
    const msg = `Erro crítico: Variável de ambiente '${name}' não está configurada!`;
    // Throw to fail fast in server startup
    throw new Error(msg);
  }
  return envVar.trim();
};

/**
 * Remove trailing slash de URL
 */
const normalizeUrl = (url: string): string => {
  return url.replace(/\/$/, "");
};

/**
 * Configuração centralizada de API
 * DEVE ser importada e usada em todas as chamadas de API
 */
export const API_CONFIG = {
  // URLs do backend
  BACKEND_URL_SERVER: normalizeUrl(validateEnv(process.env.KEP_API, "KEP_API")),

  BACKEND_URL_CLIENT: normalizeUrl(
    validateEnv(process.env.NEXT_PUBLIC_BACKEND_URL, "NEXT_PUBLIC_BACKEND_URL"),
  ),

  // Configurações de timeout e retry
  FETCH_TIMEOUT: 15000, // 15 segundos
  RETRY_MAX_ATTEMPTS: 3,
  RETRY_DELAY_MS: 2000,

  // Endpoints padrões (mapeamento de rotas)
  ENDPOINTS: {
    AUTH: {
      LOGIN: "/api/auth/login",
      REGISTER: "/api/auth/register",
      ME: "/api/me",
      LOGOUT: "/api/auth/logout",
    },
    PRODUCTS: {
      LIST: "/api/products",
      VARIATIONS: "/api/products/variacoes/todas",
      FILTERS: "/api/products/filters",
    },
    ORDERS: {
      LIST: "/api/orders",
      CREATE: "/api/orders/checkout",
      CART: "/api/orders/cart",
      CART_CLEAR: "/api/orders/cart/clear",
    },
    USERS: {
      PROFILE: "/api/users",
      PROFILE_BY_ID: (id: string) => `/api/users/${id}/profile`,
      PEDIDOS: (id: string) => `/api/users/${id}/pedidos`,
    },
    PEDIDOS: {
      LIST: "/api/pedidos",
      GET_BY_ID: (id: string) => `/api/pedidos/${id}`,
    },
  },
} as const;

/**
 * Sistema de logging padronizado para requisições API
 * Todos os logs usam emojis para fácil identificação em logs
 */
export const apiLog = {
  /**
   * Log de requisição sendo enviada
   * @param method - Método HTTP (GET, POST, etc)
   * @param url - URL da requisição
   * @param details - Detalhes adicionais (attempt, tamanho, etc)
   */
  request: (method: string, url: string, details?: string) => {
    // no-op logging in production build
  },

  /**
   * Log de sucesso na requisição
   * @param method - Método HTTP
   * @param status - Status HTTP
   * @param message - Mensagem descritiva
   */
  success: (method: string, status: number, message?: string) => {},

  /**
   * Log de erro na requisição
   * @param error - Descrição do erro
   * @param details - Detalhes técnicos adicionais
   */
  error: (error: string, details?: string) => {
    console.error(`❌ ${error}${details ? ` - ${details}` : ""}`);
  },

  /**
   * Log de aviso (usando fallback, etc)
   * @param message - Mensagem de aviso
   */
  warning: (message: string) => {},

  /**
   * Log de retry automático
   * @param attempt - Número da tentativa atual
   * @param maxAttempts - Máximo de tentativas
   */
  retry: (attempt: number, maxAttempts: number) => {},

  /**
   * Log de timeout
   * @param timeoutMs - Tempo de timeout em ms
   */
  timeout: (timeoutMs: number) => {
    console.error(`⏳ Timeout excedido (${timeoutMs}ms) - backend pode estar indisponível`);
  },

  /**
   * Log de fallback sendo usado
   * @param endpoint - Endpoint que falhou
   * @param reason - Por que está usando fallback
   */
  fallback: (endpoint: string, reason: string) => {},
} as const;

/**
 * Validação no startup do Next.js
 * Execute isto em um arquivo de inicialização para garantir vars de env
 */
export function validateAPIConfig() {
  try {
    // Isto vai lançar erro se KEP_API ou NEXT_PUBLIC_BACKEND_URL não estão definidos
    const _ = API_CONFIG;
    return true;
  } catch (error) {
    console.error("❌ Erro ao validar configuração de API:");
    console.error(error);
    return false;
  }
}
