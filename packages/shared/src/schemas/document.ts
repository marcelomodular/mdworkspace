import { z } from "zod";
import { documentStatusValues, documentTypeValues } from "../constants/document";

export const documentFrontmatterSchema = z.object({
  type: z.enum(documentTypeValues).default("note"),
  status: z.enum(documentStatusValues).optional(),
  tags: z.array(z.string()).optional(),
  assignee: z.string().optional(),
  start: z.string().optional(),
  due: z.string().optional(),
});

export type DocumentFrontmatterInput = z.infer<typeof documentFrontmatterSchema>;
