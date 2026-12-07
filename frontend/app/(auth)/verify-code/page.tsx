"use client";

import { Button } from "@/components/ui/button";
import { useTheme } from "@/context/ThemeContext";
import { ArrowLeft, Loader2, AlertCircle, CheckCircle2, Moon, Sun } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useRef, useEffect, Suspense } from "react";

function VerifyCodeForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    if (!email) {
      router.push("/forgot-password");
    }
  }, [email, router]);

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) value = value.slice(0, 1);
    if (value && !/^\d$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 6) {
      setCode(pasted.split(""));
      inputRefs.current[5]?.focus();
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const fullCode = code.join("");
    if (fullCode.length !== 6) {
      setError("Digite o código completo de 6 dígitos");
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: fullCode }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Código inválido");
      }

      setSuccess(true);
      setTimeout(() => {
        router.push(`/reset-password?token=${encodeURIComponent(data.resetToken)}`);
      }, 1500);
    } catch (err: any) {
      setError(err.message || "Erro ao verificar código");
      setCode(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  if (!email) return null;

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="flex justify-center mb-6">
        <Link href="/" className="inline-block">
          <div className="relative w-32 h-12 sm:w-40 sm:h-16">
            <Image
              src={theme === "dark" ? "/Logo_branca.png" : "/Logo_preta.png"}
              alt="Logo"
              fill
              className="object-contain"
              sizes="128px"
              priority
            />
          </div>
        </Link>
      </div>

      <div className="mb-4 text-start">
        <Link
          href="/forgot-password"
          className="inline-flex items-center text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
        >
          <ArrowLeft size={16} className="mr-1" />
          Voltar
        </Link>
      </div>

      <div className="relative bg-white dark:bg-neutral-800 rounded-2xl shadow-xl p-6 sm:p-8">
        <Button
          type="button"
          onClick={toggleTheme}
          variant="ghost"
          size="sm"
          className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 rounded-full text-gray-500 dark:text-gray-400"
          aria-label="Alternar tema"
        >
          {theme === "dark" ? <Sun size={16} className="sm:w-[18px] sm:h-[18px]" /> : <Moon size={16} className="sm:w-[18px] sm:h-[18px]" />}
        </Button>

        <div className="text-center mb-6 sm:mb-8">
          <div className="w-12 h-12 sm:w-14 sm:h-14 mx-auto mb-3 sm:mb-4 rounded-full bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center">
            {success ? (
              <CheckCircle2 size={20} className="sm:w-6 sm:h-6 text-green-600" />
            ) : (
              <span className="text-xl sm:text-2xl font-bold text-primary-600">6</span>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-2">
            {success ? "Código verificado!" : "Verifique seu email"}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm px-2">
            {success
              ? "Redirecionando..."
              : `Digite o código de 6 dígitos enviado para ${email}`}
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-5 sm:space-y-6">
          <div className="flex justify-center gap-1.5 sm:gap-2" onPaste={handlePaste}>
            {code.map((digit, index) => (
              <input
                key={index}
                ref={(el) => { inputRefs.current[index] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className="w-10 h-12 sm:w-12 sm:h-14 text-center text-lg sm:text-xl font-bold rounded-lg border-2 border-gray-200 dark:border-neutral-600 bg-white dark:bg-neutral-700 text-gray-900 dark:text-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition"
                disabled={success}
              />
            ))}
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-3 py-2.5 sm:px-4 sm:py-3 rounded-lg text-xs sm:text-sm flex items-start gap-2">
              <AlertCircle size={14} className="mt-0.5 flex-shrink-0 sm:w-4 sm:h-4" />
              <span>{error}</span>
            </div>
          )}

          <Button
            type="submit"
            disabled={isLoading || success}
            className="w-full bg-primary-600 hover:bg-primary-700 font-semibold py-2.5 sm:py-3 px-4 flex items-center justify-center gap-2 text-sm sm:text-base"
          >
            {isLoading ? (
              <>
                <Loader2 size={16} className="animate-spin sm:w-[18px] sm:h-[18px]" />
                Verificando...
              </>
            ) : success ? (
              <>
                <CheckCircle2 size={16} className="sm:w-[18px] sm:h-[18px]" />
                Verificado!
              </>
            ) : (
              "VERIFICAR CÓDIGO"
            )}
          </Button>

          <Button
            type="button"
            onClick={() => router.push(`/forgot-password?email=${encodeURIComponent(email)}`)}
            variant="link"
            className="w-full text-xs sm:text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 py-2"
            disabled={isLoading}
          >
            Reenviar código
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function VerifyCodePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-neutral-950 dark:to-neutral-900 flex items-center justify-center p-4 fixed inset-0 z-[100]">
      <Suspense fallback={
        <div className="w-full max-w-md mx-auto p-8 text-center text-gray-500">
          Carregando...
        </div>
      }>
        <VerifyCodeForm />
      </Suspense>
    </div>
  );
}
