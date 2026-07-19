"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";

const signupSchema = z.object({
  email: z.string().email("Adresse email invalide."),
  handle: z
    .string()
    .min(3, "Le pseudo doit faire au moins 3 caractères.")
    .max(20, "Le pseudo doit faire au plus 20 caractères.")
    .regex(/^[a-zA-Z0-9_]+$/, "Lettres, chiffres et underscores uniquement."),
  password: z.string().min(8, "Le mot de passe doit faire au moins 8 caractères."),
});

export interface SignupState {
  error?: string;
}

export async function signup(_prevState: SignupState, formData: FormData): Promise<SignupState> {
  const parsed = signupSchema.safeParse({
    email: formData.get("email"),
    handle: formData.get("handle"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Formulaire invalide." };
  }

  const { email, handle, password } = parsed.data;

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { handle }] },
  });
  if (existing) {
    return { error: "Cet email ou ce pseudo est déjà utilisé." };
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: { email, handle, passwordHash },
  });

  await createSession(user.id);
  redirect("/profile");
}
