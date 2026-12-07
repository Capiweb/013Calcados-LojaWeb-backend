"use client";

import { EnderecoFormData } from "@/hooks/useCheckoutForm";
import { AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, UseFormReturn } from "react-hook-form";

interface FormEnderecoProps {
  form: UseFormReturn<EnderecoFormData>;
  buscandoCEP: boolean;
  error: string;
  successMessage: string;
  onEnderecoCarregado?: (endereco: EnderecoFormData) => void; // 🆕 Callback quando um endereço é carregado
}

export function FormEndereco({
  form,
  buscandoCEP,
  error,
  successMessage,
  onEnderecoCarregado,
}: FormEnderecoProps) {
  const {
    control,
    formState: { errors },
    watch,
    setValue,
  } = form;

  const [carregandoEndereco, setCarregandoEndereco] = useState(false);

  // 🔄 Buscar endereço salvo ao montar o componente
  useEffect(() => {
    const buscarEndereco = async () => {
      try {
        setCarregandoEndereco(true);
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("authToken") || localStorage.getItem("token")
            : null;

        if (!token) {
          return;
        }

        const response = await fetch("/api/enderecos", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (response.ok) {
          const enderecos = await response.json();
          // Pegar o primeiro endereço (principal)
          if (Array.isArray(enderecos) && enderecos.length > 0) {
            const endereco = enderecos[0];

            // ✅ Preencher o ID do endereço existente para evitar POST duplicado
            setValue("id", endereco.id || "");
            // Preencher os campos do formulário
            setValue("cep", endereco.cep || "");
            setValue("rua", endereco.logradouro || endereco.rua || "");
            setValue("numero", endereco.numero || "");
            setValue("complemento", endereco.complemento || "");
            setValue("bairro", endereco.bairro || "");
            setValue("cidade", endereco.localidade || endereco.cidade || "");
            setValue("estado", endereco.uf || endereco.estado || "");

            // 🆕 Chamar callback para rastrear o endereço original
            if (onEnderecoCarregado) {
              onEnderecoCarregado({
                id: endereco.id || "",
                cep: endereco.cep || "",
                rua: endereco.logradouro || endereco.rua || "",
                numero: endereco.numero || "",
                complemento: endereco.complemento || "",
                bairro: endereco.bairro || "",
                cidade: endereco.localidade || endereco.cidade || "",
                estado: endereco.uf || endereco.estado || "",
              });
            }

          }
        } else {
        }
      } catch (error) {
        console.error("[ENDERECO] Erro ao buscar endereço:", error);
      } finally {
        setCarregandoEndereco(false);
      }
    };

    buscarEndereco();
  }, [setValue]);

  const cepValue = watch("cep");
  const cepValid = cepValue?.replace(/\D/g, "").length === 8;

  const inputClasses =
    "w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-500 focus:border-transparent transition-all disabled:bg-white dark:disabled:bg-neutral-700 disabled:cursor-not-allowed text-sm sm:text-base bg-white dark:bg-neutral-700 text-black dark:text-gray-100 placeholder:text-gray-300 dark:placeholder:text-gray-500 hover:shadow-md";

  const errorClasses = "border-red-300 focus:ring-red-500";

  return (
    <div className="space-y-3 sm:space-y-5">
      {carregandoEndereco && (
        <div className="p-3 sm:p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg flex gap-3 text-sm sm:text-base items-center">
          <Loader2 className="w-5 h-5 text-blue-500 dark:text-blue-400 shrink-0 animate-spin" />
          <p className="font-semibold text-blue-900 dark:text-blue-300">
            Carregando endereço salvo...
          </p>
        </div>
      )}

      {error && (
        <div className="p-3 sm:p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg flex gap-3 text-sm sm:text-base">
          <AlertCircle className="w-5 h-5 text-red-500 dark:text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-red-900 dark:text-red-300">{error}</p>
          </div>
        </div>
      )}

      {successMessage && (
        <div className="p-3 sm:p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg flex gap-3 text-sm sm:text-base">
          <CheckCircle className="w-5 h-5 text-green-500 dark:text-green-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-green-900 dark:text-green-300">{successMessage}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        {/* CEP */}
        <div className="sm:col-span-1">
          <label className="block text-xs sm:text-sm font-semibold text-gray-900 dark:text-gray-200 mb-1.5 sm:mb-2">
            CEP <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Controller
              name="cep"
              control={control}
              render={({ field }) => (
                <>
                  <input
                    {...field}
                    type="text"
                    placeholder="12345-678"
                    maxLength={9}
                    disabled={buscandoCEP}
                    className={`${inputClasses} ${errors.cep ? errorClasses : ""}`}
                  />
                  {buscandoCEP && (
                    <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-500 animate-spin" />
                  )}
                  {cepValid && !buscandoCEP && (
                    <CheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-green-500" />
                  )}
                </>
              )}
            />
          </div>
          {errors.cep && (
            <p className="text-red-500 text-xs sm:text-sm mt-1">
              {errors.cep.message}
            </p>
          )}
        </div>

        {/* Rua */}
        <div className="sm:col-span-2">
          <label className="block text-xs sm:text-sm font-semibold text-gray-900 dark:text-gray-200 mb-1.5 sm:mb-2">
            Rua <span className="text-red-500">*</span>
          </label>
          <Controller
            name="rua"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="text"
                placeholder="Nome da rua"
                disabled={buscandoCEP}
                className={`${inputClasses} ${errors.rua ? errorClasses : ""}`}
              />
            )}
          />
          {errors.rua && (
            <p className="text-red-500 text-xs sm:text-sm mt-1">
              {errors.rua.message}
            </p>
          )}
        </div>

        {/* Número */}
        <div className="sm:col-span-1">
          <label className="block text-xs sm:text-sm font-semibold text-gray-900 dark:text-gray-200 mb-1.5 sm:mb-2">
            Número <span className="text-red-500">*</span>
          </label>
          <Controller
            name="numero"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="text"
                placeholder="123"
                className={`${inputClasses} ${errors.numero ? errorClasses : ""}`}
              />
            )}
          />
          {errors.numero && (
            <p className="text-red-500 text-xs sm:text-sm mt-1">
              {errors.numero.message}
            </p>
          )}
        </div>

        {/* Complemento */}
        <div className="sm:col-span-1">
          <label className="block text-xs sm:text-sm font-semibold text-gray-900 dark:text-gray-200 mb-1.5 sm:mb-2">
            Complemento (opcional)
          </label>
          <Controller
            name="complemento"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="text"
                placeholder="Apto, bloco..."
                className={inputClasses}
              />
            )}
          />
        </div>

        {/* Bairro */}
        <div className="sm:col-span-1">
          <label className="block text-xs sm:text-sm font-semibold text-gray-900 dark:text-gray-200 mb-1.5 sm:mb-2">
            Bairro <span className="text-red-500">*</span>
          </label>
          <Controller
            name="bairro"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="text"
                placeholder="Seu bairro"
                disabled={buscandoCEP}
                className={`${inputClasses} ${errors.bairro ? errorClasses : ""}`}
              />
            )}
          />
          {errors.bairro && (
            <p className="text-red-500 text-xs sm:text-sm mt-1">
              {errors.bairro.message}
            </p>
          )}
        </div>

        {/* Cidade */}
        <div className="sm:col-span-1">
          <label className="block text-xs sm:text-sm font-semibold text-gray-900 dark:text-gray-200 mb-1.5 sm:mb-2">
            Cidade <span className="text-red-500">*</span>
          </label>
          <Controller
            name="cidade"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="text"
                placeholder="Sua cidade"
                disabled={buscandoCEP}
                className={`${inputClasses} ${errors.cidade ? errorClasses : ""}`}
              />
            )}
          />
          {errors.cidade && (
            <p className="text-red-500 text-xs sm:text-sm mt-1">
              {errors.cidade.message}
            </p>
          )}
        </div>

        {/* Estado */}
        <div className="sm:col-span-1">
          <label className="block text-xs sm:text-sm font-semibold text-gray-900 dark:text-gray-200 mb-1.5 sm:mb-2">
            UF <span className="text-red-500">*</span>
          </label>
          <Controller
            name="estado"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="text"
                placeholder="SP"
                maxLength={2}
                disabled={buscandoCEP}
                className={`${inputClasses} uppercase ${
                  errors.estado ? errorClasses : ""
                }`}
                onChange={(e) => field.onChange(e.target.value.toUpperCase())}
              />
            )}
          />
          {errors.estado && (
            <p className="text-red-500 text-xs sm:text-sm mt-1">
              {errors.estado.message}
            </p>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="p-2.5 sm:p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg text-xs sm:text-sm text-blue-900 dark:text-blue-300">
        <p className="font-medium">Preencha os campos com * para continuar</p>
      </div>
    </div>
  );
}
