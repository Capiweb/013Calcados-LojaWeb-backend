"use client";

import { useCallback, useEffect, useState } from "react";

// Definição da interface para um Endereço
export interface Address {
  id?: string;
  rua: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
}

// Definição do retorno do hook
interface UseAddressesReturn {
  addresses: Address[];
  loadings: boolean;
  errors: string | null;
  fetchAddresses: () => Promise<void>;
  createAddress: (newAddress: Omit<Address, "id">) => Promise<Address | null>;
  updateAddress: (
    id: string,
    updatedAddress: Partial<Address>,
  ) => Promise<boolean>;
  deleteAddress: (id: string) => Promise<boolean>;
  setDefaultAddress: (id: string) => Promise<boolean>;
}

const API_URL = "/api/enderecos";

export function useAddresses(): UseAddressesReturn {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loadings, setLoadings] = useState(false);
  const [errors, setError] = useState<string | null>(null);

  const getAuthToken = useCallback(() => {
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      setError("Token de autenticação não encontrado.");
      return null;
    }
    return authToken;
  }, []);

  // Função para buscar a lista de endereços
  const fetchAddresses = useCallback(async () => {
    setLoadings(true);
    setError(null);
    const authToken = getAuthToken();

    if (!authToken) {
      setLoadings(false);
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message ||
            `Erro ${response.status}: ${response.statusText}`,
        );
      }

      const data: Address[] = await response.json();
      setAddresses(data);
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Erro desconhecido ao buscar enderecos";
      console.error("Erro ao buscar enderecos:", errorMessage);
      setError(errorMessage);
    } finally {
      setLoadings(false);
    }
  }, [getAuthToken]);

  // Função para criar um novo endereço
  const createAddress = useCallback(
    async (newAddress: Omit<Address, "id">): Promise<Address | null> => {
      setLoadings(true);
      setError(null);
      const authToken = getAuthToken();

      if (!authToken) {
        setLoadings(false);
        return null;
      }

      try {
        const response = await fetch(API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(newAddress),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            errorData.message ||
              `Erro ${response.status}: ${response.statusText}`,
          );
        }

        const createdAddress: Address = await response.json();
        // Adiciona o novo endereço à lista local
        setAddresses((prev) => [...prev, createdAddress]);
        return createdAddress;
      } catch (err) {
        const errorMessage =
          err instanceof Error
            ? err.message
            : "Erro desconhecido ao criar endereço";
        console.error("💥 Erro ao criar endereço:", errorMessage);
        setError(errorMessage);
        return null;
      } finally {
        setLoadings(false);
      }
    },
    [getAuthToken],
  );

  // Efeito para carregar os endereços na montagem do componente
  useEffect(() => {
    fetchAddresses();
  }, []);

  // Função para atualizar um endereço existente
  const updateAddress = useCallback(
    async (id: string, updatedAddress: Partial<Address>): Promise<boolean> => {
      setLoadings(true);
      setError(null);
      const authToken = getAuthToken();

      if (!authToken) {
        setLoadings(false);
        return false;
      }

      try {
        const response = await fetch(`${API_URL}/${id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(updatedAddress),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            errorData.message ||
              `Erro ${response.status}: ${response.statusText}`,
          );
        }

        const updated: Address = await response.json();
        // Atualiza o endereço na lista local
        setAddresses((prev) =>
          prev.map((addr) => (addr.id === id ? updated : addr)),
        );
        return true;
      } catch (err) {
        const errorMessage =
          err instanceof Error
            ? err.message
            : "Erro desconhecido ao atualizar endereço";
        console.error("💥 Erro ao atualizar endereço:", errorMessage);
        setError(errorMessage);
        return false;
      } finally {
        setLoadings(false);
      }
    },
    [getAuthToken],
  );

  // Função para deletar um endereço
  const deleteAddress = useCallback(
    async (id: string): Promise<boolean> => {
      setLoadings(true);
      setError(null);
      const authToken = getAuthToken();

      if (!authToken) {
        setLoadings(false);
        return false;
      }

      try {
        const response = await fetch(`${API_URL}/${id}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            errorData.message ||
              `Erro ${response.status}: ${response.statusText}`,
          );
        }

        // Remove o endereço da lista local
        setAddresses((prev) => prev.filter((addr) => addr.id !== id));
        return true;
      } catch (err) {
        const errorMessage =
          err instanceof Error
            ? err.message
            : "Erro desconhecido ao deletar endereço";
        console.error("💥 Erro ao deletar endereço:", errorMessage);
        setError(errorMessage);
        return false;
      } finally {
        setLoadings(false);
      }
    },
    [getAuthToken],
  );

  // Função para definir um endereço como padrão
  const setDefaultAddress = useCallback(
    async (id: string): Promise<boolean> => {
      setLoadings(true);
      setError(null);
      const authToken = getAuthToken();

      if (!authToken) {
        setLoadings(false);
        return false;
      }

      try {
        const response = await fetch(`${API_URL}/${id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ isDefault: true }),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            errorData.message ||
              `Erro ${response.status}: ${response.statusText}`,
          );
        }

        const updated: Address = await response.json();
        // Atualiza os endereços: define este como padrão e remove de outros
        setAddresses((prev) =>
          prev.map((addr) => ({
            ...addr,
            isDefault: addr.id === id ? true : false,
          })),
        );
        return true;
      } catch (err) {
        const errorMessage =
          err instanceof Error
            ? err.message
            : "Erro desconhecido ao definir endereço padrão";
        console.error("💥 Erro ao definir endereço padrão:", errorMessage);
        setError(errorMessage);
        return false;
      } finally {
        setLoadings(false);
      }
    },
    [getAuthToken],
  );

  return {
    addresses,
    loadings,
    errors,
    fetchAddresses,
    createAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
  };
}
