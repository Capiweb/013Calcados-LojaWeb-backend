// lib/api-client.ts
// Cliente HTTP para chamar as rotas proxy

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<ApiResponse<T>> {
    try {
      const url = `${this.baseUrl}${endpoint}`;
      const response = await fetch(url, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: data.message || "Erro na requisição",
          errors: data.errors,
        };
      }

      return {
        success: true,
        data,
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Erro desconhecido",
      };
    }
  }

  // ===== AUTH =====
  async login(email: string, password: string) {
    return this.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, senha: password }),
    });
  }

  async register(
    name: string,
    email: string,
    password: string,
    confirmPassword: string,
  ) {
    return this.request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        nome: name,
        email,
        senha: password,
        confirmarSenha: confirmPassword,
      }),
    });
  }

  // ===== NEWSLETTER =====
  async subscribeNewsletter(email: string) {
    return this.request("/api/newsletter", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  }
}

export const apiClient = new ApiClient();
