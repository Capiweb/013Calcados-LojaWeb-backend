"use client";

import { useAuth } from "@/hooks/useAuth";
import { Heart, House, Moon, ShoppingCart, Sun } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { useSearchProducts } from "@/hooks/useSearchProducts";
import { extractUserIdFromToken, isTokenExpired } from "@/lib/jwt-utils";
import siteConfig from "@/lib/config.json";
import { useCart, useFavorites } from "../../hooks";
import { useColors } from "../useColors";
import { useTheme } from "@/context/ThemeContext";

// Componente de Timer de Promoção para Mobile
function PromoTimerMobile() {
  return (
  <div className="w-full bg-linear-to-r from-primary-500 to-primary-600 text-white text-xs">
      <div className="px-3 py-2">
        <div className="flex items-center justify-center">
          <span className="font-semibold">{siteConfig.aplicacao.boasVindas}</span>
        </div>
      </div>
    </div>
  );
}

// Versão alternativa mais compacta do timer (para telas muito pequenas)
function CompactPromoTimer() {
  return (
  <div className="w-full bg-linear-to-r from-primary-500 to-primary-600 text-white">
      <div className="px-3 py-1.5">
        <div className="flex items-center justify-center">
          <span className="text-sm font-semibold">{siteConfig.aplicacao.boasVindas}</span>
        </div>
      </div>
    </div>
  );
}

export function HeaderMobile() {
  const { colors } = useColors();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const { favorites } = useFavorites();
  const { getCartItemsCount } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const promoRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  // sensible defaults to avoid initial flicker where content shows behind header
  const [spacerHeight, setSpacerHeight] = useState<number>(84);
  const cartCount = getCartItemsCount();
  const favoritesCount = isAuthenticated ? favorites.length : 0;

  // Search hook (mobile)
  const { query, setQuery, results, loading } = useSearchProducts("");

  // compute spacer height to match promo + header heights (for safe-area / notch devices)
  useEffect(() => {
    function updateSpacer() {
      try {
        const promoEl = promoRef.current as HTMLElement | null;
        const headerEl = headerRef.current as HTMLElement | null;
        const promoH = promoEl ? promoEl.getBoundingClientRect().height : 0;
        const headerH = headerEl ? headerEl.getBoundingClientRect().height : 0;
        const total = Math.ceil(promoH + headerH);
        setSpacerHeight(total);
      } catch (e) {
        // ignore measurement errors
      }
    }

    updateSpacer();

    // Use ResizeObserver to catch size changes reliably (images/fonts/DOM changes)
    let ro: ResizeObserver | null = null;
    try {
      if (typeof window !== "undefined" && 'ResizeObserver' in window) {
        ro = new ResizeObserver(() => {
          // debounce a bit
          setTimeout(updateSpacer, 40);
        });
        if (promoRef.current) ro.observe(promoRef.current);
        if (headerRef.current) ro.observe(headerRef.current);
      }
    } catch (e) {
      ro = null;
    }

    // Fallback listeners
    window.addEventListener("resize", updateSpacer);
    window.addEventListener("orientationchange", updateSpacer);
    window.addEventListener("pageshow", updateSpacer);
    window.addEventListener("load", updateSpacer);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === 'visible') updateSpacer();
    });

    // small timeout to catch layout changes after fonts/images load
    const t = setTimeout(updateSpacer, 250);
    return () => {
      window.removeEventListener("resize", updateSpacer);
      window.removeEventListener("orientationchange", updateSpacer);
      window.removeEventListener("pageshow", updateSpacer);
      window.removeEventListener("load", updateSpacer);
      document.removeEventListener("visibilitychange", () => {});
      clearTimeout(t);
      if (ro) {
        try {
          if (promoRef.current) ro.unobserve(promoRef.current);
          if (headerRef.current) ro.unobserve(headerRef.current);
          ro.disconnect();
        } catch (e) {
          // ignore
        }
      }
    };
  }, [isOpen]);

  const handleAccountClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Se houver userId do hook, usar. Caso contrário, tentar extrair do token.
    if (!authLoading && user?.id) {
      router.push(`/usuario/${user.id}`);
      return;
    }

    // Tentar extrair do token quando o hook ainda não tiver userId
    const token = typeof window !== "undefined" ? (localStorage.getItem("authToken") || localStorage.getItem("token")) : null;
    if (token && !isTokenExpired(token)) {
      const idFromToken = extractUserIdFromToken(token);
      if (idFromToken) {
        router.push(`/usuario/${idFromToken}`);
        return;
      }
    }

    if (authLoading) {
      return;
    }

    router.push("/login");
  };

  if (!colors) {
    return (
      <header className="fixed top-0 left-0 right-0 w-full border-b border-neutral-200 dark:border-gray-700 bg-white dark:bg-neutral-900 z-50 lg:hidden pt-12">
        <div className="px-4 h-14">
          <div className="animate-pulse rounded bg-neutral-200 dark:bg-gray-700 h-8" />
        </div>
      </header>
    );
  }

  return (
    <>
      <div
        className="fixed top-0 left-0 right-0 lg:hidden z-50 flex flex-col"
      >
        <div ref={promoRef as any} className="flex-shrink-0">
          <CompactPromoTimer />
        </div>
        <header
          ref={headerRef as any}
          className="w-full border-b border-neutral-200 dark:border-gray-700 bg-white dark:bg-neutral-900 shadow-sm flex-shrink-0"
        >
          <div className="px-4">
            <div className="flex h-12 items-center justify-start">
              <div className="shrink-0">
                <Link
                  href="/"
                  className="inline-flex items-center transition-opacity hover:opacity-80 py-5"
                >
                  <Image
                    src={theme === "dark" ? "/Logo_branca.png" : "/Logo_preta.png"}
                    alt="Logo"
                    width={50}
                    height={30}
                    className="object-contain"
                    priority
                  />
                </Link>
              </div>
              <div className="flex items-center gap-2 ml-auto">
                <Link
                  href={"/"}
                  className="flex flex-col items-center hover:text-primary-600 transition cursor-pointer font-petra"
                >
                  <House size={18} />
                </Link>
                <Link
                  href="/favoritos"
                  className="relative p-1.5 hover:text-primary-600 transition-colors"
                  title="Favoritos"
                >
                  <Heart size={18} />
                  {favoritesCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-primary-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-bold">
                      {favoritesCount}
                    </span>
                  )}
                </Link>
                <Link
                  href="/carrinho"
                  className="relative p-1.5 hover:text-primary-600 transition-colors"
                >
                  <ShoppingCart size={18} />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-primary-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-bold">
                      {cartCount}
                    </span>
                  )}
                </Link>
                <button
                  onClick={toggleTheme}
                  className="p-1.5 hover:text-primary-600 transition-colors"
                  title={theme === "dark" ? "Modo claro" : "Modo escuro"}
                  aria-label={theme === "dark" ? "Ativar modo claro" : "Ativar modo escuro"}
                >
                  {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
                </button>
                <button
                  onClick={() => setIsOpen(!isOpen)}
                  className={`p-1.5 transition-all duration-300 ease-in-out transform ${
                    isOpen ? "text-primary-600" : "hover:text-primary-600"
                  }`}
                  title="Menu"
                >
                  <div className="relative w-5 h-5">
                    <div
                      className={`absolute w-5 h-0.5 bg-current transition-all duration-300 ease-in-out `}
                      style={{
                        top: isOpen ? "10px" : "4px",
                        transform: isOpen ? "rotate(45deg)" : "rotate(0deg)",
                      }}
                    ></div>
                    <div
                      className={`absolute w-5 h-0.5 bg-current transition-all duration-300 ease-in-out ${
                        isOpen ? "opacity-0" : "opacity-100"
                      }`}
                      style={{
                        top: "10px",
                        transform: isOpen
                          ? "translateX(-20px)"
                          : "translateX(0px)",
                      }}
                    ></div>
                    <div
                      className={`absolute w-5 h-0.5 bg-current transition-all duration-300 ease-in-out`}
                      style={{
                        top: isOpen ? "10px" : "16px",
                        transform: isOpen ? "rotate(-45deg)" : "rotate(0deg)",
                      }}
                    ></div>
                  </div>
                </button>
              </div>
            </div>

            <div className="pb-2.5 pt-2">
              <div className="relative max-w-md mx-auto">
                <svg
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  type="text"
                  placeholder="Buscar calçados..."
                  className="w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm bg-gray-50 dark:bg-gray-700 dark:text-gray-300"
                />
                {query && (
                  <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-lg shadow-lg z-50 max-h-64 overflow-auto">
                    {loading && <div className="p-3 text-sm text-gray-500 dark:text-gray-400">Buscando...</div>}
                    {!loading && results.length === 0 && <div className="p-3 text-sm text-gray-500 dark:text-gray-400">Nenhum resultado</div>}
                    {!loading && results.map((r) => (
                      <a key={r.id} href={`/produto/${r.slug}`} className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 border-b border-gray-100 dark:border-gray-700 last:border-0">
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
          </div>

          {isOpen && (
            <nav className="border-t border-primary-100 dark:border-gray-700 bg-white dark:bg-neutral-900 shadow-lg">
              <div className="px-3 py-1.5">
                <div className="space-y-0.5">
                  {[
                    { label: "MASCULINO", href: "/produtos?categoria=masculino&limit=30&page=1" },
                    { label: "FEMININO", href: "/produtos?categoria=feminino&limit=30&page=1" },
                    { label: "ESPORTIVOS", href: "/produtos?categoria=esportivos&limit=30&page=1" },
                    { label: "PROMOÇÕES", href: "/produtos?emPromocao=true&limit=30&page=1" },
                    { label: "NOVIDADES", href: "/produtos?limit=30&page=1" },
                  ].map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="block px-3 py-2.5 font-medium text-gray-900 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-primary-600 transition-colors rounded-lg"
                      onClick={() => setIsOpen(false)}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
                <div className="border-t border-gray-100 dark:border-gray-700 mt-2 pt-2">
                  <Link
                    href={user?.id ? `/usuario/${user.id}` : "/login"}
                    className="block w-full text-left py-2.5 px-3 font-medium text-gray-900 dark:text-gray-100 hover:text-primary-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors rounded-lg"
                    onClick={() => setIsOpen(false)}
                  >
                    Minha Conta
                  </Link>
                  <Link
                    href="https://wa.me/+5513981160933"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block py-2.5 px-3 font-medium text-gray-900 dark:text-gray-100 hover:text-primary-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors rounded-lg"
                  >
                    Contato
                  </Link>
                </div>
              </div>
            </nav>
          )}
        </header>
      </div>

      <div className="lg:hidden" style={{ height: `${spacerHeight}px` }} />
    </>
  );
}
