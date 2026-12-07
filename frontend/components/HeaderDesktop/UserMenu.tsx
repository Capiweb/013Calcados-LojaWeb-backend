"use client";

import { Button } from "@/components/ui/button";
import { LogOut, Package, Settings, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

interface UserMenuProps {
  isAuthenticated: boolean;
  userId?: string | null;
  userName?: string | null;
  onLogout?: () => void;
}

export function UserMenu({
  isAuthenticated,
  userId,
  userName,
  onLogout,
}: UserMenuProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  const handleNavigatePerfil = useCallback(() => {
    if (userId) {
      router.push(`/usuario/${userId}`);
      setIsOpen(false);
    }
  }, [userId, router]);

  const handleLogout = useCallback(() => {
    if (onLogout) {
      onLogout();
    }
    setIsOpen(false);
  }, [onLogout]);

  const handleLoginRedirect = useCallback(() => {
    router.push("/login");
    setIsOpen(false);
  }, [router]);

  const userInitial = userName ? userName.charAt(0).toUpperCase() : "U";

  return (
    <div className="relative">
      {/* Botão Principal - Apenas o ícone */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        variant="ghost"
        className="relative w-10 h-10 rounded-full hover:bg-primary-50"
        title={isAuthenticated ? `Olá, ${userName}` : "Fazer Login"}
      >
        {isAuthenticated ? (
          <div className="w-8 h-8 rounded-full bg-primary-500 text-white flex items-center justify-center font-bold text-sm border-2 border-primary-600">
            {userInitial}
          </div>
        ) : (
          <User
            size={24}
            className="text-black hover:text-primary-600 transition"
          />
        )}
      </Button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
          {isAuthenticated ? (
            <>
              {/* Header com informações do usuário logado */}
              <div className="px-4 py-3 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-500 text-white flex items-center justify-center font-bold">
                    {userInitial}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">
                      {userName || "Usuário"}
                    </div>
                    <div className="text-xs text-gray-500">Sua </div>
                  </div>
                </div>
              </div>

              {/* Menu Items */}
              <div className="py-2">
                {/* Meu Perfil */}
                <Button
                  onClick={handleNavigatePerfil}
                  variant="ghost"
                  className="w-full justify-start gap-3 px-4 py-2 text-gray-700 hover:bg-primary-50 hover:text-primary-600 font-petra"
                >
                  <User size={18} />
                  <span>Meu Perfil</span>
                </Button>

                {/* Meus Pedidos */}
                <Button
                  onClick={async () => {
                    const id = await (await import("@/lib/get-current-user-id")).getCurrentUserId();
                    if (id) {
                      router.push(`/usuario/${id}?tab=order`);
                    } else {
                      router.push("/login");
                    }
                    setIsOpen(false);
                  }}
                  variant="ghost"
                  className="w-full justify-start gap-3 px-4 py-2 text-gray-700 hover:bg-primary-50 hover:text-primary-600 font-petra"
                >
                  <Package size={18} />
                  <span>Meus Pedidos</span>
                </Button>

                {/* Meus Endereços (usar userId) */}
                <Button
                  onClick={() => {
                    const userId =
                      typeof window !== "undefined"
                        ? localStorage.getItem("userId")
                        : null;
                    if (userId) {
                      router.push(`/usuario/${userId}?tab=addresses`);
                    } else {
                      router.push("/login");
                    }
                    setIsOpen(false);
                  }}
                  variant="ghost"
                  className="w-full justify-start gap-3 px-4 py-2 text-gray-700 hover:bg-primary-50 hover:text-primary-600 font-petra"
                >
                  <Settings size={18} />
                  <span>Meus Endereços</span>
                </Button>

                {/* Divider */}
                <div className="my-2 border-t border-gray-100" />

                {/* Logout */}
                <Button
                  onClick={handleLogout}
                  variant="ghost"
                  className="w-full justify-start gap-3 px-4 py-2 text-red-600 hover:bg-red-50 font-petra"
                >
                  <LogOut size={18} />
                  <span>Sair da Conta</span>
                </Button>
              </div>
            </>
          ) : (
            <>
              {/* Usuário NÃO autenticado */}
              <div className="px-4 py-3 border-b border-gray-100">
                <div className="text-sm font-semibold text-gray-900">
                  Bem-vindo!
                </div>
                <div className="text-xs text-gray-500">
                  Faça login para acessar sua conta
                </div>
              </div>

              <div className="py-2">
                <Button
                  onClick={handleLoginRedirect}
                  variant="ghost"
                  className="w-full justify-start gap-3 px-4 py-2 text-gray-700 hover:bg-primary-50 hover:text-primary-600 font-petra"
                >
                  <User size={18} />
                  <span>Fazer Login</span>
                </Button>

                <Button
                  onClick={() => {
                    router.push("/register");
                    setIsOpen(false);
                  }}
                  variant="default"
                  className="w-full justify-start gap-3 px-4 py-2 font-petra font-semibold"
                >
                  <span>Criar Conta</span>
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
