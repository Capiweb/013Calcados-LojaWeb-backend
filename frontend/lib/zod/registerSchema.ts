import { z } from "zod";

export const registerSchema = z
  .object({
    name: z.string().min(3, "Nome deve ter no mínimo 3 caracteres"),

    email: z.string().min(1, "E-mail é obrigatório").email("E-mail inválido"),

    password: z
      .string()
      .min(8, "Senha deve ter no mínimo 8 caracteres")
      .regex(/[A-Z]/, "Deve conter letra maiúscula")
      .regex(/[0-9]/, "Deve conter número"),

    confirmPassword: z.string().min(1, "Confirme sua senha"),
    phone: z
      .string()
      .min(10, "Telefone inválido")
      .refine((v) => v.replace(/\D/g, "").length >= 10, {
        message: "Telefone inválido",
      }),
    documento: z
      .string()
      .min(1, "Documento é obrigatório")
      .refine((v) => v.replace(/\D/g, "").length === 11, {
        message: "Documento inválido",
      }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não conferem",
    path: ["confirmPassword"],
  });

// Tipo inferido
export type RegisterSchema = z.infer<typeof registerSchema>;
