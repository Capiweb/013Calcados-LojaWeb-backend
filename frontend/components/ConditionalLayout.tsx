"use client";

import Footer from "@/components/Footer/Footer";
import HeaderDesktop from "@/components/HeaderDesktop/page";
import { usePathname } from "next/navigation";

const AUTH_ROUTES = ["/login", "/register", "/forgot-password", "/verify-code", "/reset-password"];

export default function ConditionalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname === route);

  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950">
      {!isAuthRoute && <HeaderDesktop />}
      {children}
      {!isAuthRoute && <Footer />}
    </div>
  );
}
