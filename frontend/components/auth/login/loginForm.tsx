/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/context/ThemeContext";
import { ArrowLeft, Eye, EyeOff, Moon, Sun } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Input from "../ui/Input";

interface LoginFormProps {
  registered?: boolean;
  reset?: boolean;
}

export default function LoginForm({ registered, reset }: LoginFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const router = useRouter();
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    if (typeof window !== "undefined" && localStorage.getItem("authToken")) {
      router.push("/");
    }
  }, [router]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Enviar no formato correto que o backend espera
      const credentials = { email, senha };

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();
      if (!response.ok) {
        console.error("❌ Erro na resposta:", data);

        // Extrair mensagem de erro apropriada
        const errorMessage =
          data.error ||
          data.message ||
          data.details ||
          (data.rawData && `Resposta inválida: ${data.rawData}`) ||
          `Falha no login (${response.status}). Verifique suas credenciais.`;

        throw new Error(errorMessage);
      }

      // Verificar se a resposta contém token e user
      if (!data.token || !data.user) {
        throw new Error("Resposta inválida do servidor");
      }

      // Garantir que user tem ID e papel (backend pode não retornar)
      const user = {
        ...data.user,
        id: data.user.id || data.user.email || "user-" + Date.now(),
        papel: data.user.papel || "USUARIO",
      };

      // Usar o hook useAuth para fazer login
      login(data.token, user);

      // Verifica se há URL de retorno salva, caso contrário vai para home
      const redirectUrl =
        typeof window !== "undefined"
          ? localStorage.getItem("redirectAfterLogin") || "/"
          : "/";

      // Remove a URL salva para não reutilizá-la
      if (typeof window !== "undefined") {
        localStorage.removeItem("redirectAfterLogin");
      }

      router.push(redirectUrl);
      router.refresh();
    } catch (err: any) {
      console.error("❌ Erro no login:", err);
      setError(err.message || "Erro desconhecido");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-4">
      <div className="flex justify-center mb-6">
        <Link href="/" className="inline-block">
          <div className="relative w-40 h-16">
            <Image
              src={theme === "dark" ? "/Logo_branca.png" : "/Logo_preta.png"}
              alt="Logo"
              fill
              className="object-contain"
              sizes="160px"
              priority
            />
          </div>
        </Link>
      </div>

      <div className="mb-4 text-start">
        <Link
          href="/"
          className="inline-flex items-center text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
        >
          <ArrowLeft size={16} className="mr-1" />
          Voltar para loja
        </Link>
      </div>

      <div className="relative bg-white dark:bg-neutral-800 rounded-2xl shadow-xl p-8">
        <Button
          type="button"
          onClick={toggleTheme}
          variant="ghost"
          size="sm"
          className="absolute top-4 right-4 p-2 rounded-full text-gray-500 dark:text-gray-400"
          aria-label="Alternar tema"
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </Button>
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Faça seu login
          </h1>
          <p className="text-gray-600 dark:text-gray-400">Entre na sua conta</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              E-mail
            </label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              filled={email.length > 0}
              placeholder="seu@email.com"
              autoComplete="email"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Senha
            </label>
            <Input
              type={showPassword ? "text" : "password"}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
              filled={senha.length > 0}
              placeholder="••••••••"
              suffix={
                <Button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  variant="ghost"
                  size="xs"
                  className="text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </Button>
              }
            />
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
              <strong>Erro:</strong> {error}
            </div>
          )}

          {reset && (
            <div className="bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded-lg text-sm">
              <strong>Sucesso:</strong> Senha alterada com sucesso! Faça login com sua nova senha.
            </div>
          )}

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary-600 hover:bg-primary-700 font-semibold py-3 px-4"
          >
            {isLoading ? "Entrando..." : "ENTRAR"}
          </Button>

          <div className="text-center">
            <Link
              href="/forgot-password"
              className="text-sm text-primary-600 hover:text-primary-500 font-medium"
            >
              Esqueceu sua senha?
            </Link>
          </div>
        </form>

        <div className="mt-8 text-center">
          <p className="text-gray-600 dark:text-gray-400">
            Não tem uma conta?{" "}
            <Link
              href="/register"
              className="font-semibold text-primary-600 hover:text-primary-500"
            >
              CRIAR CONTA
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
