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

export const contactSchema = z
  .object({
    intent: z.enum([firstIntent.id, ...otherIntents.map((item) => item.id)] as [
      ContactIntent,
      ...ContactIntent[],
    ]),
    name: z.string().trim().min(2, "Informe seu nome.").max(120),
    email: z
      .string()
      .trim()
      .max(254)
      .refine(
        (value) => !value || z.string().email().safeParse(value).success,
        "Informe um e-mail válido.",
      )
      .optional()
      .default(""),
    company: z.string().trim().max(160).optional().default(""),
    product: z
      .enum([...productIds, ""])
      .optional()
      .default(""),
    context: z.string().trim().max(500).optional().default(""),
    message: z
      .string()
      .trim()
      .min(20, "Conte um pouco mais. Use pelo menos 20 caracteres.")
      .max(4000, "Use até 4.000 caracteres."),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.intent === "product" && !data.product)
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["product"],
        message: "Escolha o produto que deseja conhecer.",
      });
  });

export type ContactPayload = z.infer<typeof contactSchema>;
