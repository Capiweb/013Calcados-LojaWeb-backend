"use client";

import { Button } from "@/components/ui/button";
import AlertModal from "@/components/Modals/AlertModal";
import { useAlert } from "@/hooks/useAlert";
import { cn } from "@/lib/utils";
import { FileText, Mail, Phone, Save, User, X } from "lucide-react";
import { useState } from "react";

interface UserData {
  nome: string;
  email: string;
  telefone: string;
  cpf: string;
  
  fotoPerfil?: string;
}

interface UserDataManagerProps {
  profile?: {
    id: string;
    nome: string;
    email: string;
    papel?: string;
    criadoEm?: string;
    atualizadoEm?: string;
    enderecos?: Array<{
      rua: string;
      numero: string;
      complemento?: string;
      bairro: string;
      cidade: string;
      estado: string;
      cep: string;
    }>;
    pedidos?: Array<{
      id: string;
      status: "PENDENTE" | "ENVIADO" | "ENTREGUE";
      criadoEm: string;
      atualizadoEm?: string;
    }>;
    documento?: string;
    telefone?: string;
  };
  initialData?: UserData;
  onSave?: (data: UserData) => void;
}

export default function UserDataManager({
  profile,
  initialData,
  onSave,
}: UserDataManagerProps) {
  const {
    isOpen,
    alertConfig,
    closeAlert,
    handleConfirm,
    error: showError,
  } = useAlert();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<UserData>(
    initialData ||
      (profile && {
        nome: profile.nome || "",
        email: profile.email || "",
        telefone: (profile as any).telefone || "",
        cpf: (profile as any).documento || "",
      }) || {
        nome: "",
        email: "",
        telefone: "",
        cpf: "",
      },
  );

  const [profileImage, setProfileImage] = useState<string | null>(null);

  // Helpers to format/unformat phone and CPF for display while keeping raw digits in state
  const onlyDigits = (s?: string) => (s ? s.replace(/\D/g, "") : "");

  const formatCPF = (value?: string) => {
    const d = onlyDigits(value);
    if (!d) return "";
    if (d.length <= 3) return d;
    if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
    if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
    return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9, 11)}`;
  };

  const formatPhone = (value?: string) => {
    const d = onlyDigits(value);
    if (!d) return "";
    // DDD + number. Handle 8,9,10,11 digit scenarios
    if (d.length <= 2) return `(${d}`;
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length === 7 || d.length === 8) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    if (d.length === 9) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    // default for 11+ (common mobile: 11 digits => (XX) XXXXX-XXXX)
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7, 11)}`;
  };

  const handleInputChange = (field: keyof UserData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!formData.nome || !formData.email || !formData.telefone) {
      showError(
        "Campos Obrigatórios",
        "Por favor, preencha os campos obrigatórios",
      );
      return;
    }
    onSave?.(formData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData(
      initialData ||
        (profile && {
          nome: profile.nome || "",
          email: profile.email || "",
          telefone: (profile as any).telefone || "",
          cpf: (profile as any).documento || "",
        }) || {
          nome: "",
          email: "",
          telefone: "",
          cpf: "",
        },
    );
    setIsEditing(false);
  };

  const getInitial = () => {
    return formData.nome.charAt(0).toUpperCase();
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="bg-white dark:bg-neutral-800 rounded-2xl border-2 border-[#f2f4f6] dark:border-gray-700 px-[26px] pt-[26px] pb-4 mb-6">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h2 className="text-[#101727] dark:text-white text-2xl font-bold font-poppins">
              Meus Dados
            </h2>
            <p className="text-[#495565] dark:text-gray-400 text-base font-normal font-roboto">
              Gerencie suas informações pessoais
            </p>
          </div>
          
        </div>
      </div>

      {/* Form */}
      <div className="bg-white dark:bg-neutral-800 rounded-2xl border-2 border-[#f2f4f6] dark:border-gray-700 px-[26px] pt-[26px] pb-6">
        <div className="space-y-6">
          {/* Profile Picture Section */}
          <div className="border-b-2 border-[#f2f4f6] dark:border-gray-700 pb-6">
            <div className="flex items-center gap-6">
              {/* Avatar */}
              <div className="w-24 h-24 bg-gradient-to-b from-primary-500 to-primary-600 rounded-full flex items-center justify-center flex-shrink-0">
                {profileImage ? (
                  <img
                    src={profileImage}
                    alt="Profile"
                    className="w-24 h-24 rounded-full object-cover"
                  />
                ) : (
                  <span className="text-white text-3xl font-bold font-roboto">
                    {getInitial()}
                  </span>
                )}
              </div>

              {/* Profile Info */}
              <div className="flex-1">
                  <h3 className="text-[#101727] dark:text-gray-200 text-base font-semibold font-roboto mb-1">
                    {formData.nome || profile?.nome || "Nome Completo"}
                  </h3>
                  <p className="text-[#495565] dark:text-gray-400 text-sm font-normal font-roboto mb-4">
                    {formData.email || profile?.email || "seu@email.com"}
                  </p>
                {isEditing && (
                  <label className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-neutral-700 text-[#101727] dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-neutral-600 transition font-semibold font-roboto text-sm cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    Alterar Foto
                  </label>
                )}
              </div>
            </div>
          </div>

          {/* Nome Completo */}
          <div>
            <label className="block text-[#354152] dark:text-gray-300 text-sm font-semibold font-roboto mb-2">
              Nome Completo
            </label>
            <div className="relative">
              <User className="absolute left-4 top-4 w-5 h-5 text-[#697282]" />
              <input
                type="text"
                value={formData.nome}
                onChange={(e) => handleInputChange("nome", e.target.value)}
                disabled={!isEditing}
                className={cn(
                  "w-full h-[52px] pl-12 pr-4 py-3 rounded-[14px] border-2 font-roboto text-base",
                  isEditing
                    ? "bg-white dark:bg-neutral-700 border-[#f2f4f6] dark:border-gray-600 focus:border-primary-500 focus:outline-none dark:text-gray-100"
                    : "bg-gray-50 dark:bg-neutral-700 border-[#f2f4f6] dark:border-gray-600 text-[#354152] dark:text-gray-300",
                )}
              />
            </div>
          </div>

          {/* E-mail */}
          <div>
            <label className="block text-[#354152] dark:text-gray-300 text-sm font-semibold font-roboto mb-2">
              E-mail
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-4 w-5 h-5 text-[#697282]" />
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                disabled={!isEditing}
                className={cn(
                  "w-full h-[52px] pl-12 pr-4 py-3 rounded-[14px] border-2 font-roboto text-base",
                  isEditing
                    ? "bg-white dark:bg-neutral-700 border-[#f2f4f6] dark:border-gray-600 focus:border-primary-500 focus:outline-none dark:text-gray-100"
                    : "bg-gray-50 dark:bg-neutral-700 border-[#f2f4f6] dark:border-gray-600 text-[#354152] dark:text-gray-300",
                )}
              />
            </div>
            
          </div>

          {/* Telefone */}
          <div>
            <label className="block text-[#354152] dark:text-gray-300 text-sm font-semibold font-roboto mb-2">
              Telefone
            </label>
            <div className="relative">
              <Phone className="absolute left-4 top-4 w-5 h-5 text-[#697282]" />
              <input
                type="tel"
                value={formatPhone(formData.telefone)}
                onChange={(e) => handleInputChange("telefone", onlyDigits(e.target.value))}
                disabled={!isEditing}
                className={cn(
                  "w-full h-[52px] pl-12 pr-4 py-3 rounded-[14px] border-2 font-roboto text-base",
                  isEditing
                    ? "bg-white dark:bg-neutral-700 border-[#f2f4f6] dark:border-gray-600 focus:border-primary-500 focus:outline-none dark:text-gray-100"
                    : "bg-gray-50 dark:bg-neutral-700 border-[#f2f4f6] dark:border-gray-600 text-[#354152] dark:text-gray-300",
                )}
              />
            </div>
          </div>

          {/* CPF */}
          <div>
            <label className="block text-[#354152] dark:text-gray-300 text-sm font-semibold font-roboto mb-2">
              CPF
            </label>
            <div className="relative">
              <FileText className="absolute left-4 top-4 w-5 h-5 text-[#697282]" />
              <input
                type="text"
                value={formatCPF(formData.cpf)}
                disabled
                className="w-full h-[52px] pl-12 pr-4 py-3 bg-gray-50 dark:bg-neutral-700 rounded-[14px] border-2 border-[#f2f4f6] dark:border-gray-600 font-roboto text-base text-[#354152] dark:text-gray-400"
              />
            </div>
            <p className="text-[#697282] text-xs font-normal font-roboto mt-2">
              CPF não pode ser alterado
            </p>
          </div>

          {/* Gênero removido (não usado) */}

          {/* Action Buttons */}
          {isEditing && (
            <div className="flex gap-3 pt-4 border-t-2 border-[#f2f4f6] dark:border-gray-700">
              <Button
                onClick={handleSave}
                className="flex-1"
              >
                <Save className="w-4 h-4" />
                Salvar Alterações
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
          )}
        </div>
      </div>

      {/* Segurança da conta removida (não utilizada) */}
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
