
import { z } from "zod";

export const formSchema = z.object({
  nomeCT: z.string().min(2, { message: "Nome do CT deve ter pelo menos 2 caracteres." }),
  corPrincipal: z.string().regex(/^#[0-9A-F]{6}$/i, { message: "Cor deve estar no formato hexadecimal." }),
  corSecundaria: z.string().regex(/^#[0-9A-F]{6}$/i, { message: "Cor deve estar no formato hexadecimal." }),
  corTerciaria: z.string().regex(/^#[0-9A-F]{6}$/i, { message: "Cor deve estar no formato hexadecimal." }),
  corFontePrincipal: z.string().regex(/^#[0-9A-F]{6}$/i, { message: "Cor deve estar no formato hexadecimal." }),
  corFonteSecundaria: z.string().regex(/^#[0-9A-F]{6}$/i, { message: "Cor deve estar no formato hexadecimal." }),
});

export type FormValues = z.infer<typeof formSchema>;

export interface PersonalizacaoConfig {
  nomeCT: string;
  logo?: string;
  corPrincipal: string;
  corSecundaria: string;
  corTerciaria: string;
  corFontePrincipal: string;
  corFonteSecundaria: string;
}

export const defaultConfig: PersonalizacaoConfig = {
  nomeCT: "CT David Eric",
  corPrincipal: "#E53935",
  corSecundaria: "#444444",
  corTerciaria: "#222222",
  corFontePrincipal: "#FFFFFF",
  corFonteSecundaria: "#888888",
};
