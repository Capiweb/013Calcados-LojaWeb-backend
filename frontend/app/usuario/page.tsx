"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AuthGuard from "@/components/auth/AuthGuard";
import { useAuth } from "@/hooks";

export default function UsuarioIndex() {
  const router = useRouter();

  const { isAuthenticated, loading } = useAuth();

  useEffect(() => {
    // Wait until auth state is known
    if (loading) return;

    // If user is not authenticated, let AuthGuard handle redirect to /login
    if (!isAuthenticated) return;

    try {
      const userEmail = typeof window !== "undefined" ? localStorage.getItem("userEmail") : null;
      if (userEmail && userEmail.trim() !== "") {
        // encodeURIComponent to safely place email in the path
        const safe = encodeURIComponent(userEmail.trim());
        router.replace(`/usuario/${safe}`);
        return;
      }

      // Fallback: if no email, try userId then redirect to /usuario/:id
      const userId = typeof window !== "undefined" ? localStorage.getItem("userId") : null;
      if (userId && userId.trim() !== "") {
        router.replace(`/usuario/${encodeURIComponent(userId.trim())}`);
        return;
      }

      // Nothing available — send to login as a safe fallback
      router.replace("/login");
    } catch (err) {
      // On error, redirect to login as a safe fallback
      router.replace("/login");
    }
  }, [router, isAuthenticated, loading]);

  // Show a minimal guarded loading UI while redirecting
  return (
    <AuthGuard requireAuth={true} redirectTo="/login">
      <div className="min-h-screen flex items-center justify-center dark:bg-neutral-950">
        <div className="dark:text-white">Redirecionando...</div>
      </div>
    </AuthGuard>
  );
}
