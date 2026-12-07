"use client";

import { Button } from "@/components/ui/button";
import { useState } from "react";

export function FormFooter() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const isValidEmail = (value: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const handleSubmit = async () => {
    setError("");
    setSuccess("");

    if (!email) return setError("Informe seu e-mail");
    if (!isValidEmail(email)) return setError("E-mail inválido");

    try {
      setLoading(true);

      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) throw new Error();

      setSuccess("E-mail cadastrado com sucesso 🎉");
      setEmail("");
    } catch {
      setError("Não foi possível cadastrar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto w-full px-4 mb-8">
      <h2 className="text-base sm:text-lg font-bold mb-2 text-center text-black">
        Receba Nossas Ofertas
      </h2>

      <p className="text-sm text-neutral-600 mb-6 text-center">
        Cadastre-se e receba em primeira mão nossos lançamentos e promoções
        exclusivas
      </p>

      <div className="flex flex-col sm:flex-row gap-2 w-full">
        <label className="input flex items-center gap-2 w-full">
          <svg
            className="h-4 opacity-50"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
          >
            <g
              strokeLinejoin="round"
              strokeLinecap="round"
              strokeWidth="2"
              fill="none"
              stroke="currentColor"
            >
              <rect width="20" height="16" x="2" y="4" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </g>
          </svg>

          <input
            type="email"
            placeholder="mail@site.com"
            className="w-full"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>

        <Button
          variant="default"
          className="w-full sm:w-auto"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? "Enviando..." : "Cadastrar"}
        </Button>
      </div>

      {error && (
        <p className="text-sm text-red-500 mt-2 text-center">{error}</p>
      )}
      {success && (
        <p className="text-sm text-green-600 mt-2 text-center">{success}</p>
      )}
    </div>
  );
}
