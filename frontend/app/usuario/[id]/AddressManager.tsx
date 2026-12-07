"use client";

import { Button } from "@/components/ui/button";
import AlertModal from "@/components/Modals/AlertModal";
import { useAlert } from "@/hooks/useAlert";
import { cn } from "@/lib/utils";
import { Check, Edit, Loader2, MapPin, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";

// Interface para o Endereço (baseada no hook useAddresses)
export interface Address {
  id?: string;
  rua: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
  isDefault?: boolean;
}

interface AddressManagerProps {
  addresses: Address[];
  loading: boolean;
  error: string | null;
  createAddress?: (newAddress: Omit<Address, "id">) => Promise<Address | null>;
  updateAddress?: (
    id: string,
    updatedAddress: Partial<Address>,
  ) => Promise<boolean>;
  deleteAddress?: (id: string) => Promise<boolean>;
  setDefaultAddress?: (id: string) => Promise<boolean>;
}

export default function AddressManager({
  addresses,
  loading,
  error,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
}: AddressManagerProps) {
  const {
    isOpen,
    alertConfig,
    closeAlert,
    handleConfirm,
    success,
    error: showError,
    confirm: showConfirm,
  } = useAlert();
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Address>>({});
  const [loadingCEP, setLoadingCEP] = useState(false);

  // Buscar dados do viaCEP
  const fetchAddressByCEP = async (cep: string) => {
    const cleanCEP = cep.replace(/\D/g, "");

    if (cleanCEP.length !== 8) {
      return;
    }

    setLoadingCEP(true);
    try {
      const response = await fetch(
        `https://viacep.com.br/ws/${cleanCEP}/json/`,
      );
      const data = await response.json();

      if (data.erro) {
        showError(
          "CEP Inválido",
          "CEP não encontrado. Verifique e tente novamente.",
        );
        setLoadingCEP(false);
        return;
      }

      setFormData((prev) => ({
        ...prev,
        rua: data.logradouro || "",
        bairro: data.bairro || "",
        cidade: data.localidade || "",
        estado: data.uf || "",
        cep: cep,
      }));
    } catch (err) {
      showError("Erro", "Erro ao buscar CEP. Tente novamente.");
      console.error("Erro ao buscar CEP:", err);
    } finally {
      setLoadingCEP(false);
    }
  };

  // Efeito para debounce do CEP
  useEffect(() => {
    const timer = setTimeout(() => {
      if (formData.cep && formData.cep.length >= 8) {
        fetchAddressByCEP(formData.cep);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [formData.cep]);

  const handleAddNew = () => {
    setFormData({
      rua: "",
      numero: "",
      complemento: "",
      bairro: "",
      cidade: "",
      estado: "",
      cep: "",
    });
    setIsAddingNew(true);
    setEditingId(null);
  };

  const handleEdit = (address: Address) => {
    setFormData(address);
    setEditingId(address.id || null);
  };

  const handleCancel = () => {
    setIsAddingNew(false);
    setEditingId(null);
    setFormData({});
  };

  const handleInputChange = (field: keyof Address, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (
      !formData.rua ||
      !formData.numero ||
      !formData.bairro ||
      !formData.cidade ||
      !formData.estado ||
      !formData.cep
    ) {
      showError(
        "Campos Obrigatórios",
        "Por favor, preencha todos os campos obrigatórios (*)",
      );
      return;
    }

    if (editingId) {
      if (updateAddress) {
        const success_result = await updateAddress(editingId, formData);
        if (success_result) {
          handleCancel();
          success("Sucesso", "Endereço atualizado com sucesso!");
        }
      } else {
        console.warn("Função updateAddress não fornecida");
      }
    } else {
      if (createAddress) {
        const created = await createAddress(formData as Omit<Address, "id">);
        if (created) {
          handleCancel();
          success("Sucesso", "Endereço adicionado com sucesso!");
        }
      } else {
        console.warn("Função createAddress não fornecida");
      }
    }
  };

  const handleDelete = async (id?: string) => {
    if (!id) return;
    showConfirm(
      "Remover Endereço",
      "Tem certeza que deseja remover este endereço?",
      {
        confirmText: "Remover",
        cancelText: "Cancelar",
        onConfirm: async () => {
          if (deleteAddress) {
            const result = await deleteAddress(id);
            if (result) {
              success("Sucesso", "Endereço removido com sucesso!");
            }
          } else {
            console.warn("Função deleteAddress não fornecida");
          }
        },
      },
    );
  };

  const handleSetDefault = async (id?: string) => {
    if (!id) return;
    if (setDefaultAddress) {
      const result = await setDefaultAddress(id);
      if (result) {
        success("Sucesso", "Endereço definido como padrão!");
      }
    } else {
      console.warn("Função setDefaultAddress não fornecida");
    }
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-0">
      {/* Header */}
  <div className="bg-white dark:bg-neutral-800 rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] dark:border-gray-700 px-4 sm:px-6.5 pt-4 sm:pt-6.5 pb-4 mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-[#101727] dark:text-white text-xl sm:text-2xl font-bold font-poppins">
              Meus Endereços
            </h2>
            <p className="text-[#495565] dark:text-gray-400 text-sm sm:text-base font-normal font-roboto">
              Gerencie seus endereços de entrega
            </p>
          </div>
        </div>
      </div>

      {/* Add/Edit Form */}
      {(isAddingNew || editingId) && (
  <div className="bg-white dark:bg-neutral-800 rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] dark:border-gray-700 px-4 sm:px-6.5 pt-4 sm:pt-6.5 pb-6 mb-6 animate-in fade-in slide-in-from-top-4 duration-300">
          <h3 className="text-[#101727] dark:text-white text-lg font-bold font-poppins mb-6">
            {isAddingNew ? "Novo Endereço" : "Editar Endereço"}
          </h3>

          <div className="space-y-4">
            {/* Rua */}
            <div>
              <label className="block text-[#101727] dark:text-gray-300 text-sm font-semibold font-roboto mb-2">
                Rua *
              </label>
              <input
                type="text"
                value={formData.rua || ""}
                onChange={(e) => handleInputChange("rua", e.target.value)}
                placeholder="Digite o nome da rua"
                className="w-full px-4 py-3 border-2 border-[#f2f4f6] dark:border-gray-600 rounded-lg focus:border-primary-500 focus:outline-none font-roboto text-sm bg-white dark:bg-neutral-700 dark:text-gray-100"
              />
            </div>

            {/* Número e Complemento */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[#101727] dark:text-gray-300 text-sm font-semibold font-roboto mb-2">
                  Número *
                </label>
                <input
                  type="text"
                  value={formData.numero || ""}
                  onChange={(e) => handleInputChange("numero", e.target.value)}
                  placeholder="Ex: 123"
                  className="w-full px-4 py-3 border-2 border-[#f2f4f6] dark:border-gray-600 rounded-lg focus:border-primary-500 focus:outline-none font-roboto text-sm bg-white dark:bg-neutral-700 dark:text-gray-100"
                />
              </div>
              <div>
                <label className="block text-[#101727] dark:text-gray-300 text-sm font-semibold font-roboto mb-2">
                  Complemento
                </label>
                <input
                  type="text"
                  value={formData.complemento || ""}
                  onChange={(e) =>
                    handleInputChange("complemento", e.target.value)
                  }
                  placeholder="Apto, sala, etc"
                  className="w-full px-4 py-3 border-2 border-[#f2f4f6] dark:border-gray-600 rounded-lg focus:border-primary-500 focus:outline-none font-roboto text-sm bg-white dark:bg-neutral-700 dark:text-gray-100"
                />
              </div>
            </div>

            {/* Bairro */}
            <div>
              <label className="block text-[#101727] dark:text-gray-300 text-sm font-semibold font-roboto mb-2">
                Bairro *
              </label>
              <input
                type="text"
                value={formData.bairro || ""}
                onChange={(e) => handleInputChange("bairro", e.target.value)}
                placeholder="Digite o bairro"
                className="w-full px-4 py-3 border-2 border-[#f2f4f6] dark:border-gray-600 rounded-lg focus:border-primary-500 focus:outline-none font-roboto text-sm bg-white dark:bg-neutral-700 dark:text-gray-100"
              />
            </div>

            {/* Cidade, Estado e CEP */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[#101727] dark:text-gray-300 text-sm font-semibold font-roboto mb-2">
                  Cidade *
                </label>
                <input
                  type="text"
                  value={formData.cidade || ""}
                  onChange={(e) => handleInputChange("cidade", e.target.value)}
                  placeholder="Digite a cidade"
                  className="w-full px-4 py-3 border-2 border-[#f2f4f6] dark:border-gray-600 rounded-lg focus:border-primary-500 focus:outline-none font-roboto text-sm bg-white dark:bg-neutral-700 dark:text-gray-100"
                />
              </div>
              <div>
                <label className="block text-[#101727] dark:text-gray-300 text-sm font-semibold font-roboto mb-2">
                  Estado *
                </label>
                <input
                  type="text"
                  value={formData.estado || ""}
                  onChange={(e) => handleInputChange("estado", e.target.value)}
                  placeholder="Ex: SP"
                  maxLength={2}
                  className="w-full px-4 py-3 border-2 border-[#f2f4f6] dark:border-gray-600 rounded-lg focus:border-primary-500 focus:outline-none font-roboto text-sm uppercase bg-white dark:bg-neutral-700 dark:text-gray-100"
                />
              </div>
              <div>
                <label className="block text-[#101727] dark:text-gray-300 text-sm font-semibold font-roboto mb-2">
                  CEP *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={formData.cep || ""}
                    onChange={(e) => handleInputChange("cep", e.target.value)}
                    placeholder="Ex: 01234-567"
                    className="w-full px-4 py-3 border-2 border-[#f2f4f6] dark:border-gray-600 rounded-lg focus:border-primary-500 focus:outline-none font-roboto text-sm bg-white dark:bg-neutral-700 dark:text-gray-100"
                  />
                  {loadingCEP && (
                    <Loader2 className="absolute right-4 top-3.5 w-5 h-5 text-primary-500 animate-spin" />
                  )}
                </div>
              </div>
            </div>

            {/* Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t-2 border-[#f2f4f6] dark:border-gray-700">
              <Button
                onClick={handleSave}
                disabled={loading}
                className="flex-1"
              >
                <Check className="w-4 h-4" />
                {loading ? "Processando..." : "Salvar Endereço"}
              </Button>
              <Button
                onClick={handleCancel}
                variant="secondary"
                className="flex-1"
              >
                <X className="w-4 h-4" />
                Cancelar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Addresses List or New Address Form */}
      {addresses.length === 0 && !isAddingNew && (
        // Se não houver endereços e não estiver adicionando novo, mostrar formulário de POST
  <div className="bg-white dark:bg-neutral-800 rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] dark:border-gray-700 px-4 sm:px-6.5 pt-4 sm:pt-6.5 pb-6 mb-6">
          <h3 className="text-[#101727] dark:text-white text-lg font-bold font-poppins mb-6">
            Nenhum Endereço Cadastrado
          </h3>
          <p className="text-[#495565] dark:text-gray-400 text-sm sm:text-base font-normal font-roboto mb-6">
            Para continuar com suas compras, cadastre seu endereço de entrega.
          </p>

          <div className="space-y-4">
            {/* Rua */}
            <div>
              <label className="block text-[#101727] dark:text-gray-300 text-sm font-semibold font-roboto mb-2">
                Rua *
              </label>
              <input
                type="text"
                value={formData.rua || ""}
                onChange={(e) => handleInputChange("rua", e.target.value)}
                placeholder="Digite o nome da rua"
                className="w-full px-4 py-3 border-2 border-[#f2f4f6] dark:border-gray-600 rounded-lg focus:border-primary-500 focus:outline-none font-roboto text-sm bg-white dark:bg-neutral-700 dark:text-gray-100"
              />
            </div>

            {/* Número e Complemento */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[#101727] dark:text-gray-300 text-sm font-semibold font-roboto mb-2">
                  Número *
                </label>
                <input
                  type="text"
                  value={formData.numero || ""}
                  onChange={(e) => handleInputChange("numero", e.target.value)}
                  placeholder="Ex: 123"
                  className="w-full px-4 py-3 border-2 border-[#f2f4f6] dark:border-gray-600 rounded-lg focus:border-primary-500 focus:outline-none font-roboto text-sm bg-white dark:bg-neutral-700 dark:text-gray-100"
                />
              </div>
              <div>
                <label className="block text-[#101727] dark:text-gray-300 text-sm font-semibold font-roboto mb-2">
                  Complemento
                </label>
                <input
                  type="text"
                  value={formData.complemento || ""}
                  onChange={(e) =>
                    handleInputChange("complemento", e.target.value)
                  }
                  placeholder="Apto, sala, etc"
                  className="w-full px-4 py-3 border-2 border-[#f2f4f6] dark:border-gray-600 rounded-lg focus:border-primary-500 focus:outline-none font-roboto text-sm bg-white dark:bg-neutral-700 dark:text-gray-100"
                />
              </div>
            </div>

            {/* Bairro */}
            <div>
              <label className="block text-[#101727] dark:text-gray-300 text-sm font-semibold font-roboto mb-2">
                Bairro *
              </label>
              <input
                type="text"
                value={formData.bairro || ""}
                onChange={(e) => handleInputChange("bairro", e.target.value)}
                placeholder="Digite o bairro"
                className="w-full px-4 py-3 border-2 border-[#f2f4f6] dark:border-gray-600 rounded-lg focus:border-primary-500 focus:outline-none font-roboto text-sm bg-white dark:bg-neutral-700 dark:text-gray-100"
              />
            </div>

            {/* Cidade, Estado e CEP */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[#101727] dark:text-gray-300 text-sm font-semibold font-roboto mb-2">
                  Cidade *
                </label>
                <input
                  type="text"
                  value={formData.cidade || ""}
                  onChange={(e) => handleInputChange("cidade", e.target.value)}
                  placeholder="Digite a cidade"
                  className="w-full px-4 py-3 border-2 border-[#f2f4f6] dark:border-gray-600 rounded-lg focus:border-primary-500 focus:outline-none font-roboto text-sm bg-white dark:bg-neutral-700 dark:text-gray-100"
                />
              </div>
              <div>
                <label className="block text-[#101727] dark:text-gray-300 text-sm font-semibold font-roboto mb-2">
                  Estado *
                </label>
                <input
                  type="text"
                  value={formData.estado || ""}
                  onChange={(e) => handleInputChange("estado", e.target.value)}
                  placeholder="Ex: SP"
                  maxLength={2}
                  className="w-full px-4 py-3 border-2 border-[#f2f4f6] dark:border-gray-600 rounded-lg focus:border-primary-500 focus:outline-none font-roboto text-sm uppercase bg-white dark:bg-neutral-700 dark:text-gray-100"
                />
              </div>
              <div>
                <label className="block text-[#101727] dark:text-gray-300 text-sm font-semibold font-roboto mb-2">
                  CEP *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={formData.cep || ""}
                    onChange={(e) => handleInputChange("cep", e.target.value)}
                    placeholder="Ex: 01234-567"
                    className="w-full px-4 py-3 border-2 border-[#f2f4f6] dark:border-gray-600 rounded-lg focus:border-primary-500 focus:outline-none font-roboto text-sm bg-white dark:bg-neutral-700 dark:text-gray-100"
                  />
                  {loadingCEP && (
                    <Loader2 className="absolute right-4 top-3.5 w-5 h-5 text-primary-500 animate-spin" />
                  )}
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t-2 border-[#f2f4f6] dark:border-gray-700">
              <Button
                onClick={handleSave}
                disabled={loading}
                className="flex-1"
              >
                <Check className="w-4 h-4" />
                {loading ? "Processando..." : "Cadastrar Endereço"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Addresses List */}
      <div className="space-y-4">
        {loading && addresses.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-[#495565] font-roboto animate-pulse">
              Carregando seus endereços...
            </p>
          </div>
        ) : addresses.length === 0 ? (
          <div className="bg-white dark:bg-neutral-800 rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] dark:border-gray-700 p-6 sm:p-8 text-center">
            <MapPin className="w-10 sm:w-12 h-10 sm:h-12 text-[#d0d0d0] mx-auto mb-4" />
            <p className="text-[#495565] text-sm sm:text-base font-normal font-roboto">
              Nenhum endereço cadastrado
            </p>
          </div>
        ) : (
          addresses.map((address: Address) => (
            <div
              key={address.id}
              className={cn(
                "bg-white dark:bg-neutral-800 rounded-xl sm:rounded-2xl border-2 p-4 sm:p-6 transition-all",
                address.isDefault
                  ? "border-primary-500 bg-primary-500/5"
                  : "border-[#f2f4f6] dark:border-gray-700",
              )}
            >
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4">
                <div className="flex-1 w-full">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                    <h3 className="text-[#101727] dark:text-white text-base sm:text-lg font-bold font-poppins">
                      {address.rua}, {address.numero}
                    </h3>
                    {address.isDefault && (
                      <span className="px-3 py-1 bg-primary-500 text-white text-[10px] font-bold font-roboto rounded-full w-fit uppercase tracking-wider">
                        Padrão
                      </span>
                    )}
                  </div>
                  <p className="text-[#495565] dark:text-gray-400 text-xs sm:text-sm font-normal font-roboto">
                    {address.complemento && `${address.complemento} - `}
                    {address.bairro}, {address.cidade} - {address.estado}{" "}
                    {address.cep}
                  </p>
                </div>
              </div>

              {/* Edit/Remove buttons removed per request */}
            </div>
          ))
        )}
      </div>
      {error && (
        <div className="mt-4 p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg text-sm font-roboto">
          {error}
        </div>
      )}
      <AlertModal
        isOpen={isOpen}
        type={alertConfig.type}
        title={alertConfig.title}
        message={alertConfig.message}
        onClose={closeAlert}
        onConfirm={alertConfig.onConfirm ? handleConfirm : undefined}
        confirmText={alertConfig.confirmText}
        cancelText={alertConfig.cancelText}
        showCancelButton={alertConfig.showCancelButton}
        autoClose={alertConfig.autoClose}
      />
    </div>
  );
}
