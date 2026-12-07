// lib/validation.ts
import { z } from "zod";

export const passwordSchema = z
  .string()
  .min(8, "Senha deve ter no mínimo 8 caracteres")
  .regex(/[A-Z]/, "Senha deve conter pelo menos uma letra maiúscula")
  .regex(/[a-z]/, "Senha deve conter pelo menos uma letra minúscula")
  .regex(/[0-9]/, "Senha deve conter pelo menos um número")
  .regex(/[^A-Za-z0-9]/, "Senha deve conter pelo menos um caractere especial");

export const phoneSchema = z
  .string()
  .regex(
    /^\(\d{2}\) \d{4,5}-\d{4}$/,
    "Telefone deve estar no formato (11) 99999-9999"
  );
