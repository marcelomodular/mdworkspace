import { z } from "zod";
import { ValidationError } from "@/server/lib/app-error";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const titleErrorMessage = "Informe um título entre 1 e 160 caracteres.";
const slugErrorMessage = "Informe um slug válido com letras minúsculas, números e hífens.";
const contentErrorMessage = "O conteúdo da note excede o limite permitido.";
const invalidWorkspaceMessage = "Workspace inválida.";
const invalidDocumentMessage = "Note inválida.";

const workspaceSlugSchema = z
  .string()
  .trim()
  .min(1, invalidWorkspaceMessage)
  .max(120, invalidWorkspaceMessage)
  .regex(slugPattern, invalidWorkspaceMessage);

const documentReferenceSlugSchema = z
  .string()
  .trim()
  .min(1, invalidDocumentMessage)
  .max(120, invalidDocumentMessage)
  .regex(slugPattern, invalidDocumentMessage);

const documentTitleSchema = z
  .string()
  .trim()
  .min(1, titleErrorMessage)
  .max(160, titleErrorMessage);

const documentSlugSchema = z
  .string()
  .trim()
  .min(1, slugErrorMessage)
  .max(120, slugErrorMessage)
  .regex(slugPattern, slugErrorMessage);

const documentContentSchema = z.string().max(200_000, contentErrorMessage);

const createDocumentInputSchema = z.object({
  workspaceSlug: workspaceSlugSchema,
  title: documentTitleSchema,
  contentMd: documentContentSchema.optional(),
});

const updateDocumentInputSchema = z.object({
  workspaceSlug: workspaceSlugSchema,
  docSlug: documentReferenceSlugSchema,
  contentMd: documentContentSchema,
});

const updateDocumentMetadataInputSchema = z.object({
  workspaceSlug: workspaceSlugSchema,
  docSlug: documentReferenceSlugSchema,
  title: documentTitleSchema,
  slug: documentSlugSchema,
});

function parseWithSchema<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);

  if (!result.success) {
    const message = result.error.issues[0]?.message ?? "Entrada inválida.";
    throw new ValidationError(message, message);
  }

  return result.data;
}

export function parseCreateDocumentInput(input: {
  workspaceSlug: string;
  title: string;
  contentMd?: string;
}) {
  return parseWithSchema(createDocumentInputSchema, input);
}

export function parseUpdateDocumentInput(input: {
  workspaceSlug: string;
  docSlug: string;
  contentMd: string;
}) {
  return parseWithSchema(updateDocumentInputSchema, input);
}

export function parseUpdateDocumentMetadataInput(input: {
  workspaceSlug: string;
  docSlug: string;
  title: string;
  slug: string;
}) {
  return parseWithSchema(updateDocumentMetadataInputSchema, input);
}
