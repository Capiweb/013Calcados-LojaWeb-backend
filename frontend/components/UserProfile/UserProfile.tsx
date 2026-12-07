"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useUserProfile } from "@/hooks/useUserProfile";
import { ArrowLeft, LogOut, MapPin, Settings, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface UserProfileProps {
  userId: string;
}

export default function UserProfile({}: UserProfileProps) {
  const router = useRouter();
  const { profile, loading, error } = useUserProfile();
  const { logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      router.push("/");
    } catch (err) {
      console.error("Erro ao fazer logout:", err);
      setIsLoggingOut(false);
    }
  };

  const handleGoBack = () => {
    router.back();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando seu perfil...</p>
        </div>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">
            Erro ao Carregar Perfil
          </h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() => router.back()}
              className="flex-1"
            >
              Voltar
            </Button>
            <Button
              variant="default"
              onClick={() => window.location.reload()}
              className="flex-1 bg-primary-600 hover:bg-primary-700"
            >
              Tentar Novamente
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Verificar se profile foi carregado com sucesso
  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Perfil Não Encontrado
          </h1>
          <p className="text-gray-600 mb-6">
            Não conseguimos carregar as informações do seu perfil.
          </p>
          <Button
            variant="default"
            onClick={() => router.back()}
            className="bg-primary-600 hover:bg-primary-700"
          >
            Voltar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header com botões */}
        <div className="mb-6 flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={handleGoBack}
            className="gap-2"
            title="Voltar para página anterior"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Button>

          <div className="grow"></div>

          <Button
            variant="destructive"
            size="sm"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="gap-2"
            title="Fazer logout"
          >
            {isLoggingOut ? (
              <>
                <span className="loading loading-spinner loading-xs"></span>
                Saindo...
              </>
            ) : (
              <>
                <LogOut className="w-4 h-4" />
                Sair
              </>
            )}
          </Button>
        </div>

        {/* Verificar se profile foi carregado com sucesso */}
        {!profile ? (
          <div className="bg-white rounded-lg shadow-lg p-8 max-w-md mx-auto text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Perfil Não Encontrado
            </h1>
            <p className="text-gray-600 mb-6">
              Não conseguimos carregar as informações do seu perfil.
            </p>
            <Button
              variant="default"
              onClick={() => router.back()}
              className="bg-primary-600 hover:bg-primary-700"
            >
              Voltar
            </Button>
          </div>
        ) : (
          <>
            {/* Conteúdo do perfil */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Sidebar */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="text-center mb-4">
                    <div className="w-16 h-16 mx-auto bg-linear-to-br from-primary-400 to-primary-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                      {profile.nome?.charAt(0).toUpperCase() || "U"}
                    </div>
                  </div>
                  <h2 className="text-xl font-bold text-center mb-2">
                    {profile.nome}
                  </h2>
                  <p className="text-gray-600 text-center text-sm mb-4">
                    {profile.email}
                  </p>
                  <div className="divider"></div>

                  <ul className="menu menu-compact w-full">
                    <li>
                      <a className="active">
                        <ShoppingBag className="w-5 h-5" />
                        Meus Pedidos
                      </a>
                    </li>
                    <li>
                      <a>
                        <MapPin className="w-5 h-5" />
                        Meus Endereços
                      </a>
                    </li>
                    <li>
                      <a>
                        <Settings className="w-5 h-5" />
                        Configurações
                      </a>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Conteúdo principal */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-2xl font-bold mb-4">
                    Informações do Perfil
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nome
                      </label>
                      <p className="text-gray-900 font-semibold">
                        {profile.nome}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        E-mail
                      </label>
                      <p className="text-gray-900 font-semibold">
                        {profile.email}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Membro desde
                      </label>
                      <p className="text-gray-900 font-semibold">
                        {new Date(profile.criadoEm).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                  </div>

                  <div className="divider"></div>

                  {/* Endereços */}
                  <div className="mt-6">
                    <h4 className="text-lg font-bold mb-4">Meus Endereços</h4>
                    {profile.enderecos && profile.enderecos.length > 0 ? (
                      <div className="space-y-4">
                        {profile.enderecos.map((endereco, idx) => (
                          <div
                            key={idx}
                            className="border border-gray-200 rounded-lg p-4"
                          >
                            <p className="font-semibold">
                              {endereco.rua}, {endereco.numero}
                            </p>
                            {endereco.complemento && (
                              <p className="text-gray-600">
                                {endereco.complemento}
                              </p>
                            )}
                            <p className="text-gray-600">
                              {endereco.bairro}, {endereco.cidade} -{" "}
                              {endereco.estado}
                            </p>
                            <p className="text-gray-600">CEP: {endereco.cep}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500">
                        Nenhum endereço cadastrado
                      </p>
                    )}
                  </div>

                  {/* Pedidos */}
                  <div className="mt-6">
                    <h4 className="text-lg font-bold mb-4">Pedidos Recentes</h4>
                    {profile.pedidos && profile.pedidos.length > 0 ? (
                      <div className="space-y-2">
                        {profile.pedidos.slice(0, 5).map((pedido, idx) => (
                          <div
                            key={idx}
                            className="border-l-4 border-primary-500 pl-4 py-2"
                          >
                            <p className="font-semibold text-sm">
                              Pedido #{pedido.id}
                            </p>
                            <p className="text-gray-600 text-sm">
                              {new Date(pedido.criadoEm).toLocaleDateString(
                                "pt-BR",
                              )}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500">Nenhum pedido realizado</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
