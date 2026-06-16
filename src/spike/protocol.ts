import { z } from "zod";

export type ChatRole = "system" | "user" | "assistant";

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

export const toolCallSchema = z.object({
  type: z.literal("tool_call"),
  name: z.string().min(1),
  input: z.record(z.unknown()).default({}),
});

export const finalAnswerSchema = z.object({
  type: z.literal("final"),
  answer: z.string().min(1),
});

export const modelOutputSchema = z.discriminatedUnion("type", [
  toolCallSchema,
  finalAnswerSchema,
]);

export type ToolCallOutput = z.infer<typeof toolCallSchema>;
export type FinalAnswerOutput = z.infer<typeof finalAnswerSchema>;
export type ModelOutput = z.infer<typeof modelOutputSchema>;

export function parseModelOutput(content: string): ModelOutput {
  const jsonText = extractJsonObject(content);
  const parsed: unknown = JSON.parse(jsonText);
  return modelOutputSchema.parse(parsed);
}

function extractJsonObject(content: string): string {
  const trimmed = content.trim();

  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    return trimmed;
  }

  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenced?.[1]) {
    return fenced[1].trim();
  }

  const first = trimmed.indexOf("{");
  const last = trimmed.lastIndexOf("}");
  if (first >= 0 && last > first) {
    return trimmed.slice(first, last + 1);
  }

  return trimmed;
}
