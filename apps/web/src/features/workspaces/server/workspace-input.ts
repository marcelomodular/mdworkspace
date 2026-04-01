import { z } from "zod";
import { ValidationError } from "@/server/lib/app-error";

const workspaceNameErrorMessage = "Informe um nome de workspace entre 1 e 120 caracteres.";
const workspaceDescriptionErrorMessage = "A descrição da workspace excede o limite permitido.";

const createWorkspaceInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, workspaceNameErrorMessage)
    .max(120, workspaceNameErrorMessage),
  description: z
    .preprocess(
      (value) => (typeof value === "string" ? value.trim() : ""),
      z.string().max(500, workspaceDescriptionErrorMessage),
    )
    .transform((value) => (value.length > 0 ? value : null)),
});

export function parseCreateWorkspaceInput(input: {
  name: string;
  description?: string | null;
}) {
  const result = createWorkspaceInputSchema.safeParse(input);

  if (!result.success) {
    const message = result.error.issues[0]?.message ?? "Entrada inválida.";
    throw new ValidationError(message, message);
  }

  return result.data;
}
