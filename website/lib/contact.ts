import { z } from "zod";
import { productIds } from "./content";

export const intentions = [
  { id: "web", label: "Criar um site" },
  { id: "landing-page", label: "Criar uma landing page" },
  { id: "crm", label: "Criar um CRM" },
  { id: "software", label: "Desenvolver um sistema" },
  { id: "erp", label: "Desenvolver um ERP" },
  { id: "api", label: "Desenvolver uma API" },
  { id: "integrations", label: "Integrar sistemas" },
  { id: "automation", label: "Automatizar tarefas" },
  { id: "idea", label: "Desenvolver um produto" },
  { id: "product", label: "Conhecer o NV Hub ou o NV Med" },
  { id: "other", label: "Outro assunto" },
] as const;
type ContactIntent = (typeof intentions)[number]["id"];
const [firstIntent, ...otherIntents] = intentions;
const emailFormat = z.email();

export const contactSchema = z
  .strictObject({
    intent: z.enum([firstIntent.id, ...otherIntents.map((item) => item.id)] as [
      ContactIntent,
      ...ContactIntent[],
    ]),
    name: z
      .string()
      .trim()
      .min(2, "Informe seu nome.")
      .max(120, "String must contain at most 120 character(s)"),
    email: z
      .string()
      .trim()
      .max(254, "String must contain at most 254 character(s)")
      .refine(
        (value) => !value || emailFormat.safeParse(value).success,
        "Informe um e-mail válido.",
      )
      .default(""),
    company: z
      .string()
      .trim()
      .max(160, "String must contain at most 160 character(s)")
      .default(""),
    product: z.enum([...productIds, ""]).default(""),
    context: z
      .string()
      .trim()
      .max(500, "String must contain at most 500 character(s)")
      .default(""),
    message: z
      .string()
      .trim()
      .min(20, "Conte um pouco mais. Use pelo menos 20 caracteres.")
      .max(4000, "Use até 4.000 caracteres."),
  })
  .refine(({ intent, product }) => intent !== "product" || product !== "", {
    path: ["product"],
    error: "Escolha o produto que deseja conhecer.",
  });

export type ContactPayload = z.infer<typeof contactSchema>;
