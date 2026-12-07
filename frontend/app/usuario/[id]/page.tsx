/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { Button } from "@/components/ui/button";
import AuthGuard from "@/components/auth/AuthGuard";
import { UserProfilePageLoading } from "@/components/LoadingPages";
import { useUserProfileManager } from "@/hooks";
import { useAddresses } from "@/hooks/useAddresses";
import { cn } from "@/lib/utils";
import {
  Heart,
  LogOut,
  MapPin,
  Menu,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AddressManager from "../[id]/AddressManager";
import Favorite from "./Favorite";
import OrdersManager from "./OrdersManager";
import UserDataManager from "./UserDataManager";

export default function UsuarioPage() {
  const {
    profile,
    loading,
    isLoggingOut,
    error,
    activeTab,
    sidebarOpen,
    setActiveTab,
    setSidebarOpen,
    handleLogout,
    handleGoBack,
    isAdmin,
  } = useUserProfileManager();
  const {
    addresses,
    loadings,
    errors,
    createAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
  } = useAddresses();

  const router = useRouter();
  if (loading) {
    return <UserProfilePageLoading />;
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-neutral-950 flex items-center justify-center px-4">
        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-lg p-6 sm:p-8 max-w-md text-center">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Erro ao Carregar Perfil
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6 text-sm sm:text-base">
            {error || "Não conseguimos carregar as informações do seu perfil."}
          </p>
          <Button
            onClick={() => router.push("/login")}
            variant="default"
            size="lg"
          >
            Ir para Login
          </Button>
        </div>
      </div>
    );
  }

  const menuItems = [
    {
      id: "order",
      icon: ShoppingBag,
      title: "Meus Pedidos",
      desc: "Pedidos realizados",
    },
    {
      id: "info",
      icon: User,
      title: "Meus Dados",
      desc: "Informações pessoais",
    },
    {
      id: "addresses",
      icon: MapPin,
      title: "Endereços",
      desc: "Gerencie seus endereços",
    },
    {
      id: "favorite",
      icon: Heart,
      title: "Lista de Desejos",
      desc: profile?.favorites
        ? `${profile.favorites.length} produtos favoritos`
        : "Produtos favoritos",
    },
  ];

  // If backend indicates admin, add menu item
  if (isAdmin) {
  menuItems.push({ id: "admin", icon: ShoppingBag, title: "Pedidos Gerais", desc: "Gerenciar pedidos" });
  menuItems.push({ id: ("admin-products" as any), icon: Settings, title: "Gerenciar Produtos", desc: "Criar / editar produtos" });
  }

  return (
    <AuthGuard requireAuth={true}>
      <div className="min-h-screen bg-gray-50 dark:bg-neutral-950">
        {/* Promo Bar */}

        {/* Main Content */}
        <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-8">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 mb-4 sm:mb-8">
            <span
              className="text-[#697282] dark:text-gray-400 text-xs sm:text-sm font-normal font-roboto cursor-pointer hover:text-[#101727] dark:hover:text-white"
              onClick={handleGoBack}
            >
              Início
            </span>
            <span className="text-[#697282] text-xs sm:text-sm font-normal font-roboto">
              /
            </span>
            <span className="text-[#101727] dark:text-white text-xs sm:text-sm font-normal font-roboto">
              Minha Conta
            </span>
          </div>

          {/* User Greeting Card */}
          <div className="w-full h-auto sm:h-28 px-4 sm:px-6 py-4 sm:py-6 bg-gradient-to-b from-primary-500 to-primary-600 rounded-xl sm:rounded-2xl flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-4 sm:mb-8">
            <div className="w-14 sm:w-16 h-14 sm:h-16 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
              <User className="w-7 sm:w-8 h-7 sm:h-8 text-white" />
            </div>
            <div className="flex-1">
              <h1 className="text-white text-xl sm:text-2xl font-bold font-poppins">
                Olá, {profile.nome}!
              </h1>
              <p className="text-[#fffefe]/90 text-sm sm:text-base font-normal font-roboto">
                {profile.email}
              </p>
            </div>
          </div>

          {/* Main Layout: Sidebar + Content */}
          <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 lg:gap-8">
            {/* Mobile Menu Button */}
            <Button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              variant="outline"
              size="sm"
              className="lg:hidden mb-4"
            >
              {sidebarOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
              <span className="text-sm font-semibold">Menu</span>
            </Button>

            {/* Sidebar */}
            <div
              className={cn(
                "w-full lg:w-[286px] bg-white dark:bg-neutral-800 rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] dark:border-gray-700 flex flex-col overflow-hidden flex-shrink-0",
                sidebarOpen ? "block" : "hidden lg:flex",
              )}
            >
              {/* Menu Items */}
              {menuItems.map((item, idx) => {
                const IconComponent = item.icon;
                return (
                  <Button
                    key={idx}
                    variant="ghost"
                    className={cn(
                      "w-full h-auto sm:h-[68px] px-4 py-3 sm:py-0 border-l-4 justify-start rounded-none gap-3",
                      activeTab === item.id
                        ? "border-l-primary-500 bg-primary-500/5"
                        : "border-l-transparent hover:bg-gray-50 dark:hover:bg-neutral-700",
                    )}
                    onClick={() => {
                      setActiveTab(item.id as any);
                      setSidebarOpen(false);
                    }}
                  >
                    <IconComponent
                      className={cn(
                        "w-5 h-5 flex-shrink-0",
                        activeTab === item.id
                          ? "text-primary-500"
                          : "text-[#495565]",
                      )}
                    />
                    <div className="flex-1 text-left">
                      <p
                        className={cn(
                          "text-sm font-semibold font-roboto",
                          activeTab === item.id
                            ? "text-primary-500"
                            : "text-[#101727] dark:text-gray-200",
                        )}
                      >
                        {item.title}
                      </p>
                      <p className="text-[#495565] dark:text-gray-400 text-xs font-normal font-roboto">
                        {item.desc}
                      </p>
                    </div>
                  </Button>
                );
              })}

              <Button
                onClick={handleLogout}
                disabled={isLoggingOut}
                variant="ghost"
                className="w-full h-auto sm:h-[54px] px-4 py-3 sm:py-0 border-t-2 border-[#f2f4f6] dark:border-gray-700 justify-start rounded-none gap-3"
                title="Fazer logout"
              >
                {isLoggingOut ? (
                  <>
                    <span className="animate-spin">⟳</span>
                    <span className="text-sm font-semibold">Saindo...</span>
                  </>
                ) : (
                  <>
                    <LogOut className="w-5 h-5 text-[#495565] dark:text-gray-400 flex-shrink-0" />
                    <p className="text-sm font-semibold font-roboto text-[#101727] dark:text-gray-200">
                      Sair da Conta
                    </p>
                  </>
                )}
              </Button>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col gap-4 sm:gap-6 pb-8 sm:pb-12">
              {/* Cart tab removed; preserved sections: orders, addresses, info, favorites */}
              {activeTab === "addresses" && (
                <AddressManager
                  addresses={addresses}
                  loading={loadings}
                  error={errors}
                  createAddress={createAddress}
                  updateAddress={updateAddress}
                  deleteAddress={deleteAddress}
                  setDefaultAddress={setDefaultAddress}
                />
              )}
              {activeTab === "info" && <UserDataManager profile={profile} />}
              {activeTab === "order" && (
                <OrdersManager pedidos={profile.pedidos} />
              )}
              {activeTab === "admin" && profile?.papel === "ADMIN" && (
                // lazy load admin manager
                // eslint-disable-next-line @next/next/no-img-element
                (function () {
                  const Admin = require('./AdminOrdersManager').default;
                  return <Admin />;
                })()
              )}
              {(activeTab as any) === 'admin-products' && profile?.papel === 'ADMIN' && (
                // lazy load admin product manager
                (function () {
                  const Manager = require('./AdminProductManager').default;
                  return <Manager />;
                })()
              )}
              {activeTab === "favorite" && <Favorite />}
            </div>
          </div>
        </div>

        {/* Footer */}
      </div>
    </AuthGuard>
  );
}
