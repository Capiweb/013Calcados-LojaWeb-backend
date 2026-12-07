/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Cliente HTTP seguro com retry automático, timeout e tratamento de erros
 * Deve ser usado em TODAS as chamadas de API
 *
 * Recursos:
 * - Retry automático com delay progressivo
 * - Timeout configurável
 * - Fallback para dados padrão
 * - Logging padronizado
 * - Suporte para diferentes métodos HTTP
 */

import { API_CONFIG, apiLog } from "./api-config";

export interface FetchOptions extends RequestInit {
  /** Timeout em ms (default: API_CONFIG.FETCH_TIMEOUT) */
  timeout?: number;

  /** Número máximo de tentativas (default: API_CONFIG.RETRY_MAX_ATTEMPTS) */
  retry?: number;

  /** Dados para usar como fallback se todas as tentativas falharem */
  fallback?: any;

  /** Ignorar retry automático e falhar na primeira tentativa */
  noRetry?: boolean;
}

/**
 * Cliente HTTP com recursos avançados de resiliência
 * Exemplo de uso:
 *
 * // GET simples
 * const res = await APIClient.get("/api/products");
 * const data = await res.json();
 *
 * // POST com retry e fallback
 * const res = await APIClient.post("/api/orders", orderData, {
 *   retry: 3,
 *   fallback: { id: "temp-123", status: "pending" }
 * });
 *
 * // GET com timeout curto
 * const res = await APIClient.get("/api/quick-check", {
 *   timeout: 5000
 * });
 */
export class APIClient {
  /**
   * Faz uma requisição HTTP com retry automático e timeout
   *
   * @param url - URL da requisição (pode ser absoluta ou relativa)
   * @param options - Opções de requisição (timeout, retry, fallback, etc)
   * @returns Response - Sempre retorna um Response válido (ou fallback)
   * @throws Error - Apenas se todas tentativas falharem E não houver fallback
   */
  static async fetch(
    url: string,
    options: FetchOptions = {},
  ): Promise<Response> {
    const {
      timeout = API_CONFIG.FETCH_TIMEOUT,
      retry = API_CONFIG.RETRY_MAX_ATTEMPTS,
      fallback,
      noRetry = false,
      ...fetchOptions
    } = options;

    const maxAttempts = noRetry ? 1 : retry;
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        // Log da requisição
        const method = fetchOptions.method || "GET";
        if (attempt === 1) {
          apiLog.request(method, url);
        } else {
          apiLog.retry(attempt, maxAttempts);
        }

        // Criar AbortController para timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => {
          controller.abort();
        }, timeout);

        try {
          // Fazer a requisição
          const response = await fetch(url, {
            ...fetchOptions,
            signal: controller.signal,
          });

          clearTimeout(timeoutId);

          // Sucesso (2xx)
          if (response.ok) {
            apiLog.success(method, response.status);
            return response;
          }

          // Erro 4xx (cliente errou, não tenta novamente)
          if (response.status >= 400 && response.status < 500) {
            const msg = `HTTP ${response.status}: ${response.statusText}`;
            lastError = new Error(msg);
            apiLog.error(`Erro do cliente (${response.status})`);

            // Se for 404 e houver fallback, retorna fallback
            if (response.status === 404 && fallback !== undefined) {
              apiLog.fallback(url, "Não encontrado (404)");
              return new Response(JSON.stringify(fallback), {
                status: 200,
                headers: { "Content-Type": "application/json" },
              });
            }

            throw lastError;
          }

          // Erro 5xx (servidor errou, pode tentar novamente)
          if (response.status >= 500) {
            const msg = `HTTP ${response.status}: ${response.statusText}`;
            lastError = new Error(msg);
            apiLog.error(`Erro do servidor (${response.status})`);

            if (attempt < maxAttempts) {
              // Aguarda antes de tentar novamente (backoff simples)
              await new Promise((resolve) =>
                setTimeout(resolve, API_CONFIG.RETRY_DELAY_MS),
              );
              continue;
            }

            throw lastError;
          }

          // Status desconhecido
          throw new Error(`Status desconhecido: ${response.status}`);
        } finally {
          clearTimeout(timeoutId);
        }
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error);

        // Diferencia tipos de erro
        if (errorMsg.includes("abort")) {
          apiLog.timeout(timeout);
          lastError = new Error(`Timeout (${timeout}ms)`);
        } else if (errorMsg.includes("fetch")) {
          apiLog.error("Erro de rede");
          lastError = new Error("Erro de rede");
        } else {
          lastError = error instanceof Error ? error : new Error(errorMsg);
        }

        // Se for última tentativa
        if (attempt === maxAttempts) {
          // Usar fallback se disponível
          if (fallback !== undefined) {
            apiLog.fallback(url, lastError.message);
            return new Response(JSON.stringify(fallback), {
              status: 200,
              headers: { "Content-Type": "application/json" },
            });
          }

          // Sem fallback, relan erro
          apiLog.error(`Falha final`, lastError.message);
          throw lastError;
        }

        // Tentar novamente se não for última tentativa
        if (attempt < maxAttempts) {
          await new Promise((resolve) =>
            setTimeout(resolve, API_CONFIG.RETRY_DELAY_MS),
          );
        }
      }
    }

    // Não deve chegar aqui
    throw lastError || new Error("Erro desconhecido");
  }

  /**
   * GET request com suporte a retry, timeout e fallback
   * @param url - URL para fazer GET
   * @param options - Opções de requisição
   */
  static async get(url: string, options?: FetchOptions) {
    return this.fetch(url, {
      ...options,
      method: "GET",
    });
  }

  /**
   * POST request com suporte a retry, timeout e fallback
   * @param url - URL para fazer POST
   * @param body - Dados para enviar
   * @param options - Opções de requisição
   */
  static async post(url: string, body: any, options?: FetchOptions) {
    return this.fetch(url, {
      ...options,
      method: "POST",
      body: JSON.stringify(body),
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
    });
  }

  /**
   * PUT request com suporte a retry, timeout e fallback
   * @param url - URL para fazer PUT
   * @param body - Dados para atualizar
   * @param options - Opções de requisição
   */
  static async put(url: string, body: any, options?: FetchOptions) {
    return this.fetch(url, {
      ...options,
      method: "PUT",
      body: JSON.stringify(body),
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
    });
  }

  /**
   * PATCH request com suporte a retry, timeout e fallback
   * @param url - URL para fazer PATCH
   * @param body - Dados para atualizar parcialmente
   * @param options - Opções de requisição
   */
  static async patch(url: string, body: any, options?: FetchOptions) {
    return this.fetch(url, {
      ...options,
      method: "PATCH",
      body: JSON.stringify(body),
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
    });
  }

  /**
   * DELETE request com suporte a retry, timeout e fallback
   * @param url - URL para fazer DELETE
   * @param options - Opções de requisição
   */
  static async delete(url: string, options?: FetchOptions) {
    return this.fetch(url, {
      ...options,
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
    });
  }

  /**
   * Utilitário: Parse JSON com tratamento de erro
   * @param response - Response para fazer parse
   * @returns Dados parseados ou null se inválido
   */
  static async parseJSON(response: Response) {
    try {
      return await response.json();
    } catch (error) {
      apiLog.error("Erro ao fazer parse JSON");
      return null;
    }
  }
}
