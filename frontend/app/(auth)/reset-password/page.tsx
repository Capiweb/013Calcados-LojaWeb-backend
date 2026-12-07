"use client";

import { Button } from "@/components/ui/button";
import { useTheme } from "@/context/ThemeContext";
import { ArrowLeft, Lock, Loader2, Eye, EyeOff, CheckCircle2, Moon, Sun } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";
import Input from "@/components/auth/ui/Input";

export const dynamic = "force-dynamic";

function ResetPasswordContent() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const { theme, toggleTheme } = useTheme();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    if (newPassword !== confirmPassword) {
      setError("As senhas não coincidem");
      setIsLoading(false);
      return;
    }

    if (newPassword.length < 6) {
      setError("A senha deve ter no mínimo 6 caracteres");
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword, confirmPassword }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Erro ao redefinir senha");
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/login?reset=true");
      }, 2000);
    } catch (err: any) {
      setError(err.message || "Erro desconhecido");
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    router.push("/forgot-password");
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-neutral-950 dark:to-neutral-900 flex items-center justify-center p-4 fixed inset-0 z-[100]">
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
            href="/login"
            className="inline-flex items-center text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
          >
            <ArrowLeft size={16} className="mr-1" />
            Voltar para login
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
            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center">
              {success ? (
                <CheckCircle2 size={24} className="text-green-600" />
              ) : (
                <Lock size={24} className="text-primary-600" />
              )}
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {success ? "Senha alterada!" : "Nova senha"}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              {success
                ? "Redirecionando para o login..."
                : "Digite sua nova senha"}
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Nova senha
              </label>
              <Input
                type={showPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                filled={newPassword.length > 0}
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

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Confirmar senha
              </label>
              <Input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                filled={confirmPassword.length > 0}
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
                <strong>Erro:</strong> {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading || success}
              className="w-full bg-primary-600 hover:bg-primary-700 font-semibold py-3 px-4 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Salvando...
                </>
              ) : success ? (
                <>
                  <CheckCircle2 size={18} />
                  Alterada com sucesso!
                </>
              ) : (
                "ALTERAR SENHA"
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-neutral-950 dark:to-neutral-900 flex items-center justify-center"><Loader2 size={48} className="animate-spin text-primary-500" /></div>}>
      <ResetPasswordContent />
    </Suspense>
  );
}
