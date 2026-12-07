"use client";
import { Button } from "@/components/ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTheme } from "@/context/ThemeContext";
import { ArrowLeft, Eye, EyeOff, Moon, Sun } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { saveAuthTokens } from "../../../lib/auth-storage";
import {
  registerSchema,
  RegisterSchema,
} from "../../../lib/zod/registerSchema";
import Input from "../ui/Input";

type RegisterFormData = RegisterSchema;

export default function RegisterForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: data.name,
          email: data.email,
          senha: data.password,
          confirmarSenha: data.confirmPassword,
          documento: data.documento
            ? data.documento.replace(/\D/g, "")
            : undefined,
            telefone: data.phone ? data.phone.replace(/\D/g, "") : undefined,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        // If the register endpoint returned tokens, use them.
        // Otherwise try to login automatically to obtain tokens.
        let tokenResult = result;

        if (!result || !result.token) {
          try {
            const loginResp = await fetch(`/api/auth/login`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email: data.email, senha: data.password }),
            });

            const loginJson = await loginResp.json();

            if (!loginResp.ok) {
              // Account created but automatic login failed
              setError(loginJson.message || "Conta criada, mas falha no login automático");
              setIsLoading(false);
              return;
            }

            tokenResult = loginJson;
          } catch (err) {
            console.error("Erro ao tentar login automático:", err);
            setError("Conta criada, mas falha no login automático");
            setIsLoading(false);
            return;
          }
        }

        // ✅ Salvar tokens usando função auxiliar
        saveAuthTokens({
          token: tokenResult.token,
          userId: tokenResult.userId || tokenResult.id,
          userName: tokenResult.userName || tokenResult.nome,
          email: data.email,
          name: data.name,
        });

        // Disparar evento para outros componentes
        window.dispatchEvent(new Event("authChange"));

        // Redirecionar para página que o usuário queria acessar, ou para home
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
      } else {
        setError(result.message || "Erro ao criar conta");
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.error("Erro de conexão:", err);
      setError("Erro de conexão com o servidor");
    } finally {
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  return (
    <div className="w-full max-w-md">
      {/* Link "Voltar para loja" acima do card */}
      <div className="mb-4 text-start">
        <Link
          href="/"
          className="inline-flex items-center text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
        >
          <ArrowLeft size={16} className="mr-1" />
          Voltar para loja
        </Link>
      </div>

      {/* Card de registro */}
      <div className="relative bg-white dark:bg-neutral-800 rounded-2xl shadow-xl overflow-hidden mb-4">
        <Button
          type="button"
          onClick={toggleTheme}
          variant="ghost"
          size="sm"
          className="absolute top-4 right-4 z-10 p-2 rounded-full text-gray-500 dark:text-gray-400"
          aria-label="Alternar tema"
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </Button>
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white whitespace-nowrap overflow-hidden text-ellipsis">
              Dê um start nas suas compras
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2 text-center">Crie sua conta</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Nome completo
              </label>
              <Input
                type="text"
                placeholder="João Silva"
                {...register("name")}
                error={errors.name?.message}
                filled={!!watch("name")}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                E-mail
              </label>
              <Input
                type="email"
                placeholder="seu@email.com"
                {...register("email")}
                error={errors.email?.message}
                filled={!!watch("email")}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Documento (CPF)
              </label>
              <Input
                type="text"
                placeholder="000.000.000-00"
                {...register("documento")}
                error={errors.documento?.message}
                filled={!!watch("documento")}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Telefone
              </label>
              <Input
                type="text"
                placeholder="(99) 99999-9999"
                {...register("phone")}
                error={errors.phone?.message}
                filled={!!watch("phone")}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Senha
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Mínimo 8 caracteres"
                  {...register("password")}
                  error={errors.password?.message}
                  className="pr-10"
                />
                <Button
                  type="button"
                  onClick={togglePasswordVisibility}
                  variant="ghost"
                  size="sm"
                  className="absolute inset-y-0 right-0 pr-2 flex items-center text-gray-400 hover:text-gray-600"
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </Button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Confirmar senha
              </label>
              <div className="relative">
                <Input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Digite a senha novamente"
                  {...register("confirmPassword")}
                  error={errors.confirmPassword?.message}
                  className="pr-10"
                />
                <Button
                  type="button"
                  onClick={toggleConfirmPasswordVisibility}
                  variant="ghost"
                  size="sm"
                  className="absolute inset-y-0 right-0 pr-2 flex items-center text-gray-400 hover:text-gray-600"
                  aria-label={
                    showConfirmPassword ? "Ocultar senha" : "Mostrar senha"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </Button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div className="text-xs text-gray-500 dark:text-gray-400">
              Ao criar sua conta, você concorda com nossa{" "}
              <Link
                href="/politica-de-privacidade"
                className="text-primary-600 hover:underline hover:text-primary-500 transition-colors"
              >
                Política de Privacidade
              </Link>{" "}
              e{" "}
              <Link
                href="/termos-de-uso"
                className="text-primary-600 hover:underline hover:text-primary-500 transition-colors"
              >
                Termos de Uso
              </Link>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-linear-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white font-semibold"
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  CRIANDO...
                </>
              ) : (
                "CRIAR CONTA"
              )}
            </Button>
          </form>

          <div className="mt-8">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white dark:bg-neutral-800 text-gray-500 dark:text-gray-400">Ou</span>
              </div>
            </div>

            <div className="mt-6 text-center">
              <p className="text-gray-600 dark:text-gray-400">
                Já tem uma conta?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-primary-600 hover:text-primary-500 transition-colors"
                >
                  FAZER LOGIN
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Texto de proteção de dados FORA do card */}
      <div className="text-center">
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Seus dados estão protegidos e seguros conosco
        </p>
      </div>
    </div>
  );
}
