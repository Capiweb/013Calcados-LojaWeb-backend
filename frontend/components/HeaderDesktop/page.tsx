"use client";

import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/useCart";
import { useFavorites } from "@/hooks/useFavorites";
import { Heart, House, Moon, Search, ShoppingCart, Sun, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { useSearchProducts } from "@/hooks/useSearchProducts";
import { extractUserIdFromToken, isTokenExpired } from "@/lib/jwt-utils";
import siteConfig from "@/lib/config.json";
import { HeaderMobile } from "../HeaderMobile/HeaderMobile";
import { useRouter } from "next/navigation";
import { useTheme } from "@/context/ThemeContext";

interface PromoBarProps {
  // Dados da API
  title?: string;
  subtitle?: string;
  shippingText?: string;
  endText?: string;

  // Data de término da promoção (formato: "2024-12-31T23:59:59")
  promoEndDate?: string;

  // Ou usar tempo fixo em segundos
  promoDurationSeconds?: number;

  // Flags de controle
  showTimer?: boolean;
  showShippingInfo?: boolean;

  // Estilos (pode vir da API)
  backgroundColor?: string;
  textColor?: string;
  highlightColor?: string;
  showIcons?: boolean;
}

// Interface para o timer
interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

// Função para calcular o tempo restante
const calculateTimeLeft = (endDate: string): TimeLeft => {
  const difference = new Date(endDate).getTime() - new Date().getTime();

  if (difference <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isExpired: true,
    };
  }

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / 1000 / 60) % 60),
    seconds: Math.floor((difference / 1000) % 60),
    isExpired: false,
  };
};

// Função para calcular tempo restante a partir de segundos
const calculateTimeLeftFromSeconds = (totalSeconds: number): TimeLeft => {
  if (totalSeconds <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isExpired: true,
    };
  }

  return {
    days: Math.floor(totalSeconds / (60 * 60 * 24)),
    hours: Math.floor((totalSeconds % (60 * 60 * 24)) / (60 * 60)),
    minutes: Math.floor((totalSeconds % (60 * 60)) / 60),
    seconds: Math.floor(totalSeconds % 60),
    isExpired: false,
  };
};

// Componente PromoBar ajustado conforme o SVG
function PromoBar({
  title = "OFERTAS DO DIA",
  subtitle = "",
  shippingText = "sssss",
  endText = "Termina em:",
  promoEndDate = "2024-12-31T23:59:59", // Data futura padrão
  promoDurationSeconds, // Alternativa: duração em segundos
  showTimer = true,
  showShippingInfo = true,
  backgroundColor = "bg-gradient-to-r from-primary-500 to-primary-600",
  textColor = "text-white",
  showIcons = true,
}: PromoBarProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => {
    // Estado inicial baseado no tipo de timer escolhido
    if (promoDurationSeconds !== undefined) {
      return calculateTimeLeftFromSeconds(promoDurationSeconds);
    }
    return calculateTimeLeft(promoEndDate);
  });

  useEffect(() => {
    if (!showTimer || timeLeft.isExpired) return;

    const timer = setInterval(() => {
      if (promoDurationSeconds !== undefined) {
        // Se usando duração em segundos, decrementar
        const newTimeLeft = calculateTimeLeftFromSeconds(
          promoDurationSeconds - 1,
        );
        setTimeLeft(newTimeLeft);

        // Atualizar a duração para o próximo ciclo
        // Note: Na prática, você precisaria manter um estado para promoDurationSeconds
        // ou usar uma data fixa. Vou manter a lógica com data fixa para simplicidade
      } else {
        setTimeLeft(calculateTimeLeft(promoEndDate));
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [showTimer, promoEndDate, promoDurationSeconds, timeLeft.isExpired]);

  // Renderizar o timer com dados mockados ou reais
  const renderTimer = () => {
    // Dados mockados para demonstração (caso o timer esteja expirado)
    const mockTime = {
      days: 2,
      hours: 15,
      minutes: 30,
      seconds: 45,
    };

    const displayTime = timeLeft.isExpired ? mockTime : timeLeft;

    // Se o timer expirou, mostrar mensagem
    if (timeLeft.isExpired && !promoDurationSeconds) {
      return (
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium">Promoção encerrada</span>
          <div className="flex items-center gap-2">
            {Object.entries(mockTime).map(([key, value], index) => {
              const labelMap: Record<string, string> = {
                days: "dias",
                hours: "horas",
                minutes: "min",
                seconds: "sec",
              };

              return (
                <React.Fragment key={key}>
                  <div className="flex flex-col items-center">
                    <div className="bg-black/20 px-3 py-1 rounded-lg min-w-12 text-center">
                      <span className="font-mono font-bold text-xl">
                        {value.toString().padStart(2, "0")}
                      </span>
                    </div>
                    <span className="text-xs mt-1 opacity-90">
                      {labelMap[key]}
                    </span>
                  </div>
                  {index < 3 && <span className="text-lg font-bold">:</span>}
                </React.Fragment>
              );
            })}
          </div>
          <span className="text-xs text-yellow-200 ml-2">(Demo)</span>
        </div>
      );
    }

    const timeUnits = [
      { value: displayTime.days, label: "dias" },
      { value: displayTime.hours, label: "horas" },
      { value: displayTime.minutes, label: "min" },
      { value: displayTime.seconds, label: "sec" },
    ];

    return (
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium">{endText}</span>
        <div className="flex items-center gap-2">
          {timeUnits.map((unit, index) => (
            <React.Fragment key={index}>
              <div className="flex flex-col items-center">
                <div className="bg-black/20 px-3 py-1 rounded-lg min-w-12 text-center">
                  <span className="font-mono font-bold text-xl">
                    {unit.value.toString().padStart(2, "0")}
                  </span>
                </div>
                <span className="text-xs mt-1 opacity-90">{unit.label}</span>
              </div>
              {index < timeUnits.length - 1 && (
                <span className="text-lg font-bold">:</span>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  };

  const { query, setQuery, results, loading } = useSearchProducts("");

  return (
    <div className={`bg-linear-to-r from-primary-500 to-primary-600 text-white text-sm`}>
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-center">
          <span className="font-semibold">{siteConfig.aplicacao.boasVindas}</span>
        </div>
      </div>
    </div>
  );
}

// Versão alternativa do PromoBar com timer mockado fixo
function PromoBarMockedTimer() {
  // Estado para o timer mockado
  const [mockTime, setMockTime] = useState({
    days: 2,
    hours: 15,
    minutes: 30,
    seconds: 45,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setMockTime((prev) => {
        let { days, hours, minutes, seconds } = prev;

        // Decrementar segundos
        if (seconds > 0) {
          seconds--;
        } else {
          seconds = 59;
          if (minutes > 0) {
            minutes--;
          } else {
            minutes = 59;
            if (hours > 0) {
              hours--;
            } else {
              hours = 23;
              if (days > 0) {
                days--;
              } else {
                // Reset para valores mockados quando chegar a zero
                days = 2;
                hours = 15;
                minutes = 30;
                seconds = 45;
              }
            }
          }
        }

        return { days, hours, minutes, seconds };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const timeUnits = [
    { value: mockTime.days, label: "dias" },
    { value: mockTime.hours, label: "horas" },
    { value: mockTime.minutes, label: "min" },
    { value: mockTime.seconds, label: "sec" },
  ];

  return (
    <div className="bg-linear-to-r from-primary-500 to-primary-600 text-white text-sm">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-center">
          <span className="font-semibold">{siteConfig.aplicacao.boasVindas}</span>
        </div>
      </div>
    </div>
  );
}

// Agora o componente principal HeaderDesktop
export default function HeaderDesktop() {
  const [isMounted, setIsMounted] = React.useState(false);
  const { getCartItemsCount } = useCart();
  const { favorites } = useFavorites();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const cartCount = isMounted ? getCartItemsCount() : 0;
  const favoritesCount = isMounted ? favorites.length : 0;

  // Search hook (light debounce)
  const { query, setQuery, results, loading } = useSearchProducts("");

  // Always render a safe href on the server (/login) to avoid hydration mismatch.
  // Use a client-side click handler to navigate to the user page when possible.
  const handleAccountClick = async (e: React.MouseEvent) => {
    // Allow normal navigation fallback (href) when JS disabled; otherwise do client nav
    e.preventDefault();
    e.stopPropagation();

    try {
      const id = await (await import("@/lib/get-current-user-id")).getCurrentUserId();
      if (id) {
        router.push(`/usuario/${id}`);
        return;
      }

      // Fallback para /login
      router.push("/login");
    } catch (err) {
      console.warn("Erro ao navegar para conta:", err);
      router.push("/login");
    }
  };

  const accountHref = "/login"; // safe server-rendered href

  return (
    <>
      <header className="sticky top-0 z-50 bg-white dark:bg-neutral-900 shadow-md dark:shadow-neutral-800 w-full">
        {/* Use classes hidden/flex do tailwind para controlar mobile/desktop */}
        <div className="hidden md:block">
          {" "}
          <Link href={"/produtos?emPromocao=true&limit=30&page=1"}>
            {/* Escolha uma das versões: */}

            {/* Versão 1: Com timer real baseado em data futura */}
            {/* <PromoBar 
          promoEndDate="2024-12-31T23:59:59"
          title="BLACK FRIDAY"
          subtitle="Até 70% OFF"
        /> */}

            {/* Versão 2: Com timer mockado em tempo real (recomendada para demonstração) */}
            <PromoBarMockedTimer />

            {/* Versão 3: Timer simples com duração em segundos */}
            {/* <PromoBar 
          promoDurationSeconds={86400} // 24 horas em segundos
          title="PROMOÇÃO RELÂMPAGO"
          subtitle="Apenas hoje!"
        /> */}
          </Link>
          {/* Main Header */}
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between gap-8">
              {/* Logo */}
              <div className="shrink-0">
                <Link href="/">
                  <Image
                    src={theme === "dark" ? "/Logo_branca.png" : "/Logo_preta.png"}
                    alt="Logo da Loja"
                    width={120}
                    height={40}
                    className="object-contain"
                  />
                </Link>
              </div>

              {/* Search Bar */}
              <div className="flex-1 max-w-2xl">
                <div className="relative">
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                    <Search size={20} className="text-gray-900" />
                  </div>
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    type="text"
                    placeholder="Buscar calçados, marcas, modelos..."
                    className="w-full pl-10 pr-4 py-3 border border-slate-400 dark:border-gray-600 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-300 font-petra"
                  />

                  {/* Dropdown */}
                  {query && (
                    <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-lg shadow-lg z-50 max-h-64 overflow-auto">
                      {loading && <div className="p-3 text-sm text-gray-500 dark:text-gray-400">Buscando...</div>}
                      {!loading && results.length === 0 && (
                        <div className="p-3 text-sm text-gray-500 dark:text-gray-400">Nenhum resultado</div>
                      )}
                      {!loading && results.map((r) => (
                        <a
                          key={r.id}
                          href={`/produto/${r.slug}`}
                          className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 border-b border-gray-100 dark:border-gray-700 last:border-0"
                        >
                          <img src={r.imagemUrl || '/placeholder-shoe-1.jpg'} className="w-10 h-10 object-cover rounded" />
                          <div className="text-sm">
                            <div className="font-medium text-gray-900 dark:text-gray-100">{r.nome}</div>
                          </div>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* User Actions */}
              <div className="flex items-center gap-6 text-black dark:text-white">
                {/* Account */}
                <Link
                  href="/login"
                  onClick={handleAccountClick}
                  className="flex flex-col items-center hover:text-primary-600 transition cursor-pointer font-petra"
                >
                  <User size={24} />
                  <span className="text-xs mt-1">Conta</span>
                </Link>
                <Link
                  href={"/"}
                  className="flex flex-col items-center hover:text-primary-600 transition cursor-pointer font-petra"
                >
                  <House />
                  <span className="text-xs mt-1">Home</span>
                </Link>
                {/* Wishlist */}
                <Link
                  href="/favoritos"
                  className="relative flex flex-col items-center hover:text-primary-600 transition cursor-pointer font-petra"
                >
                  <Heart size={24} />
                  <span className="text-xs mt-1">Favoritos</span>
                  {favoritesCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-primary-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                      {favoritesCount > 9 ? "9+" : favoritesCount}
                    </span>
                  )}
                </Link>

                {/* Cart */}
                <Link
                  href="/carrinho"
                  className="relative flex flex-col items-center hover:text-primary-600 transition cursor-pointer font-petra"
                >
                  <ShoppingCart size={24} />
                  <span className="text-xs mt-1">Carrinho</span>
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-primary-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                      {cartCount > 9 ? "9+" : cartCount}
                    </span>
                  )}
                </Link>

                {/* Dark / Light toggle */}
                <Button
                  onClick={toggleTheme}
                  variant="ghost"
                  className="flex flex-col hover:text-primary-600 font-petra"
                  title={theme === "dark" ? "Modo claro" : "Modo escuro"}
                  aria-label={theme === "dark" ? "Ativar modo claro" : "Ativar modo escuro"}
                >
                  {theme === "dark" ? <Sun size={24} /> : <Moon size={24} />}
                  <span className="text-xs mt-1">{theme === "dark" ? "Claro" : "Escuro"}</span>
                </Button>
              </div>
            </div>
          </div>
          {/* Navigation Menu */}
          <nav className="border-t border-gray-200 dark:border-gray-700">
            <div className="container mx-auto px-4">
              <div className="flex justify-center py-3">
                <div className="flex items-center space-x-6 text-black dark:text-white">
                  <Link
                    href="/produtos?categoria=masculino&limit=30&page=1"
                    className="font-medium hover:text-primary-600 transition px-2 font-petra"
                  >
                    Masculino
                  </Link>
                  <Link
                    href="/produtos?categoria=feminino&limit=30&page=1"
                    className="font-medium hover:text-primary-600 transition px-2 font-petra"
                  >
                    Feminino
                  </Link>
                  <Link
                    href="/produtos?categoria=esportivos&limit=30&page=1"
                    className="font-medium hover:text-primary-600 transition px-2 font-petra"
                  >
                    Esportivos
                  </Link>
                  <Link
                    href="/produtos?emPromocao=true&limit=30&page=1"
                    className="font-medium hover:text-primary-600 transition px-2 font-petra"
                  >
                    Promoções
                  </Link>
                  <Link
                    href="/produtos?limit=30&page=1"
                    className="font-medium hover:text-primary-600 transition px-2 font-petra"
                  >
                    Novidades
                  </Link>
                </div>
              </div>
            </div>
          </nav>{" "}
        </div>
        <div className="block md:hidden">
          {" "}
          <HeaderMobile />{" "}
        </div>
      </header>

      <header className="sticky top-0 z-50 bg-white shadow-md"></header>
    </>
  );
}
