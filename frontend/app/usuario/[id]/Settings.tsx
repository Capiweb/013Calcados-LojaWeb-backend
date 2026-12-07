"use client";

import { Button } from "@/components/ui/button";
import {
  Mail,
  Smartphone,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";

interface NotificationItem {
  title: string;
  desc: string;
}

const emailNotifications: NotificationItem[] = [
  { title: "Atualizações de Pedidos", desc: "Status de entrega e confirmações" },
  { title: "Promoções e Ofertas", desc: "Descontos exclusivos e novidades" },
  { title: "Newsletter", desc: "Novidades e tendências de moda" },
];

const smsNotifications: NotificationItem[] = [
  { title: "Status de Pedidos", desc: "Acompanhe suas entregas por SMS" },
  { title: "Ofertas Especiais", desc: "Promoções relâmpago e descontos" },
];

export default function SettingsComponent() {
  return (
    <section className="w-full px-4 sm:px-6 lg:px-0 space-y-4 sm:space-y-6">

      {/* Header */}
  <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] px-4 sm:px-6.5 pt-4 sm:pt-6.5 pb-4">
        <h2 className="text-[#101727] text-xl sm:text-2xl font-bold font-poppins mb-2">
          Configurações da Conta
        </h2>
        <p className="text-[#495565] text-sm sm:text-base font-normal font-roboto">
          Gerencie suas preferências e privacidade
        </p>
      </div>

      {/* Email Notifications */}
  <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] px-4 sm:px-6.5 pt-4 sm:pt-6.5 pb-6">

        <div className="flex gap-3 mb-6">
          <div className="w-10 h-10 bg-primary-500/10 rounded-lg sm:rounded-[10px] flex items-center justify-center flex-shrink-0">
            <Mail className="w-5 h-5 text-primary-500" />
          </div>

          <div className="min-w-0">
            <h3 className="text-[#101727] text-base font-bold font-poppins">
              Notificações por E-mail
            </h3>
            <p className="text-[#495565] text-xs sm:text-sm font-roboto">
              Configure quais e-mails você deseja receber
            </p>
          </div>
        </div>

        <div className="space-y-2 sm:space-y-3">
          {emailNotifications.map((item, index) => (
            <label
              key={index}
              className="flex items-start sm:items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-gray-50 rounded-lg sm:rounded-[14px] cursor-pointer hover:bg-gray-100 transition"
            >
              <input
                type="checkbox"
                defaultChecked
                className="w-5 h-5 cursor-pointer flex-shrink-0 mt-1 sm:mt-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-[#101727] text-sm sm:text-base font-semibold font-roboto">
                  {item.title}
                </p>
                <p className="text-[#495565] text-xs sm:text-sm font-roboto">
                  {item.desc}
                </p>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* SMS Notifications */}
  <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] px-4 sm:px-6.5 pt-4 sm:pt-6.5 pb-6">

        <div className="flex gap-3 mb-6">
          <div className="w-10 h-10 bg-primary-500/10 rounded-lg sm:rounded-[10px] flex items-center justify-center flex-shrink-0">
            <Smartphone className="w-5 h-5 text-primary-500" />
          </div>

          <div className="min-w-0">
            <h3 className="text-[#101727] text-base font-bold font-poppins">
              Notificações por SMS
            </h3>
            <p className="text-[#495565] text-xs sm:text-sm font-roboto">
              Receba atualizações no seu celular
            </p>
          </div>
        </div>

        <div className="space-y-2 sm:space-y-3">
          {smsNotifications.map((item, index) => (
            <label
              key={index}
              className="flex items-start sm:items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-gray-50 rounded-lg sm:rounded-[14px] cursor-pointer hover:bg-gray-100 transition"
            >
              <input
                type="checkbox"
                defaultChecked
                className="w-5 h-5 cursor-pointer flex-shrink-0 mt-1 sm:mt-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-[#101727] text-sm sm:text-base font-semibold font-roboto">
                  {item.title}
                </p>
                <p className="text-[#495565] text-xs sm:text-sm font-roboto">
                  {item.desc}
                </p>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Danger Zone */}
  <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-[#ffc9c9] px-4 sm:px-6.5 pt-4 sm:pt-6.5 pb-6">

        <div className="flex gap-3 mb-6">
          <div className="w-10 h-10 bg-red-50 rounded-lg sm:rounded-[10px] flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-5 h-5 text-[#811719]" />
          </div>

          <div className="min-w-0">
            <h3 className="text-[#811719] text-base font-bold font-poppins">
              Zona de Perigo
            </h3>
            <p className="text-[#c10007] text-xs sm:text-sm font-roboto">
              Ações irreversíveis
            </p>
          </div>
        </div>

        <Button
          variant="destructive"
          className="w-full flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0 h-auto p-3 sm:p-4"
        >
          <div className="text-left">
            <p className="text-base font-semibold">
              Excluir Conta
            </p>
            <p className="text-xs sm:text-sm opacity-80">
              Remover permanentemente seus dados
            </p>
          </div>

          <ArrowRight className="w-5 h-5 flex-shrink-0" />
        </Button>

      </div>

    </section>
  );
}
