"use client";

/**
 * Helper to obtain the current user id from localStorage or from the auth token.
 * Returns string id or null if not available.
 */
export async function getCurrentUserId(): Promise<string | null> {
  if (typeof window === "undefined") return null;

  const raw = localStorage.getItem("userId");
  const isValid = (v: string | null | undefined) =>
    v !== null && v !== undefined && v !== "" && v !== "undefined" && v !== "null";

  if (isValid(raw) && typeof raw === "string") {
    const trimmed = raw.trim();
    // reject if accidentally stored an email
    if (!trimmed.includes("@")) return trimmed;
  }

  // Try to extract from token
  const token = localStorage.getItem("authToken") || localStorage.getItem("token");
  if (isValid(token) && typeof token === "string") {
    try {
      const { extractUserIdFromToken } = await import("./jwt-utils");
      const id = extractUserIdFromToken(token as string);
      if (isValid(id)) return id as string;
    } catch (err) {
      console.warn("getCurrentUserId: failed to extract id from token", err);
    }
  }

  return null;
}
