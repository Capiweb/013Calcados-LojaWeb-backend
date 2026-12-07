"use client";

import { Button } from "@/components/ui/button";
import { useTheme } from "@/context/ThemeContext";
import { ArrowLeft, Mail, Loader2, AlertCircle, Moon, Sun } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Input from "@/components/auth/ui/Input";

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Erro ao enviar código");
      }

      setSent(true);
    } catch (err: any) {
      setError(err.message || "Erro desconhecido");
    } finally {
      setIsLoading(false);
    }
  };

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
              <Mail size={24} className="text-primary-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Esqueceu sua senha?
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              {sent
                ? "Código enviado! Verifique seu email."
                : "Digite seu email para receber um código de verificação"}
            </p>
          </div>

          {sent ? (
            <div className="space-y-4">
              <div className="bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded-lg text-sm flex items-start gap-2">
                <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
                <span>Enviamos um código de 6 dígitos para <strong>{email}</strong></span>
              </div>
              <Button
                onClick={() => router.push(`/verify-code?email=${encodeURIComponent(email)}`)}
                className="w-full bg-primary-600 hover:bg-primary-700 font-semibold py-3 px-4"
              >
                Inserir código
              </Button>
              <Button
                onClick={() => setSent(false)}
                variant="link"
                className="w-full text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 py-2"
              >
                Reenviar código
              </Button>
            </div>
          ) : (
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
                />
              </div>

              {error && (
                <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
                  <strong>Erro:</strong> {error}
                </div>
              )}

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-primary-600 hover:bg-primary-700 font-semibold py-3 px-4 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Enviando...
                  </>
                ) : (
                  "ENVIAR CÓDIGO"
                )}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
