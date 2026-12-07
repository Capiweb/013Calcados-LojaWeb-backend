// components/examples/RegisterExample.tsx
"use client";

import { apiClient } from "@/lib/api-client";
import { useState } from "react";

export default function RegisterExample() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const response = await apiClient.register(
      formData.name,
      formData.email,
      formData.password,
      formData.phone
    );

    if (response.success) {
      setMessage(
        "Cadastro realizado com sucesso! ✅ Redirecionando para login..."
      );
      setFormData({ name: "", email: "", password: "", phone: "" });
      // Redirecionar após 2s
      setTimeout(() => {
        window.location.href = "/login?registered=true";
      }, 2000);
    } else {
      setMessage(`Erro: ${response.message} ❌`);
      if (response.errors) {
        console.error("Erros de validação:", response.errors);
      }
    }

    setLoading(false);
  };

  return (
    <form onSubmit={handleRegister} className="max-w-md mx-auto p-4">
      <h2 className="text-2xl font-bold mb-4">Cadastro</h2>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Nome</label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Seu nome completo"
          required
          disabled={loading}
          className="w-full px-4 py-2 border rounded-lg"
        />
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Email</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="seu@email.com"
          required
          disabled={loading}
          className="w-full px-4 py-2 border rounded-lg"
        />
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Telefone</label>
        <input
          type="tel"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          placeholder="(11) 99999-9999"
          required
          disabled={loading}
          className="w-full px-4 py-2 border rounded-lg"
        />
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Senha</label>
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Mínimo 8 caracteres, 1 maiúscula e 1 número"
          required
          disabled={loading}
          className="w-full px-4 py-2 border rounded-lg"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 disabled:opacity-50"
      >
        {loading ? "Cadastrando..." : "Cadastrar"}
      </button>

      {message && <p className="mt-4 text-center text-sm">{message}</p>}
    </form>
  );
}
