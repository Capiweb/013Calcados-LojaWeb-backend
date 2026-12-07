// components/examples/NewsletterExample.tsx
"use client";

import { apiClient } from "@/lib/api-client";
import { useState } from "react";

export default function NewsletterExample() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "">("");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const response = await apiClient.subscribeNewsletter(email);

    if (response.success) {
      setMessage("Cadastro realizado com sucesso! Verifique seu email.");
      setMessageType("success");
      setEmail("");
    } else {
      setMessage(`Erro: ${response.message}`);
      setMessageType("error");
    }

    setLoading(false);
  };

  return (
    <form onSubmit={handleSubscribe} className="max-w-md mx-auto p-4">
      <h3 className="text-lg font-bold mb-2">Inscrever-se na Newsletter</h3>

      <div className="flex gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="seu@email.com"
          required
          disabled={loading}
          className="flex-1 px-4 py-2 border rounded-lg"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50"
        >
          {loading ? "..." : "Inscrever"}
        </button>
      </div>

      {message && (
        <p
          className={`mt-2 text-sm ${
            messageType === "success" ? "text-green-600" : "text-red-600"
          }`}
        >
          {message}
        </p>
      )}
    </form>
  );
}
