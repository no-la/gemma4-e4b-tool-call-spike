import { z } from "zod";

export type ToolDefinition<Input, Output> = {
  name: string;
  description: string;
  inputSchema: z.ZodType<Input>;
  execute: (input: Input) => Promise<Output> | Output;
};

export type AnyToolDefinition = ToolDefinition<any, unknown>;

export type ToolResult =
  | {
    ok: true;
    name: string;
    output: unknown;
  }
  | {
    ok: false;
    name: string;
    error: string;
  };

const emptyInputSchema = z.object({}).strict();

const fixtureTasksInputSchema = z
  .object({
    includeDone: z.boolean().optional().default(false),
  })
  .strict();

const fixtureTasks = [
  {
    title: "家賃の振込",
    due: "today",
    priority: "high",
    done: false,
  },
  {
    title: "読書メモ整理",
    due: null,
    priority: "low",
    done: false,
  },
  {
    title: "古い通知の整理",
    due: null,
    priority: "low",
    done: true,
  },
  {
    title: "歯医者に電話する",
    due: "today",
    priority: "high",
    done: false,
  },
] as const;

export const spikeTools = [
  {
    name: "get_current_time",
    description: "Return the current local time in Asia/Tokyo.",
    inputSchema: emptyInputSchema,
    execute: () => ({
      iso: new Date().toISOString(),
      timeZone: "Asia/Tokyo",
      local: new Date().toLocaleString("ja-JP", {
        timeZone: "Asia/Tokyo",
        hour12: false,
      }),
    }),
  },
  {
    name: "get_fixture_tasks",
    description: "Return fixture tasks for the tool-call spike.",
    inputSchema: fixtureTasksInputSchema,
    execute: (input) => ({
      tasks: fixtureTasks.filter((task) => input.includeDone || !task.done),
    }),
  },
] satisfies AnyToolDefinition[];

export async function executeTool(
  tools: readonly AnyToolDefinition[],
  name: string,
  input: unknown,
): Promise<ToolResult> {
  const tool = tools.find((candidate) => candidate.name === name);
  if (!tool) {
    return {
      ok: false,
      name,
      error: `Unknown tool: ${name}`,
    };
  }

  const parsed = tool.inputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      name,
      error: parsed.error.message,
    };
  }

  try {
    const output = await tool.execute(parsed.data);
    return {
      ok: true,
      name,
      output,
    };
  } catch (error) {
    return {
      ok: false,
      name,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

export function describeTools(
  tools: readonly AnyToolDefinition[],
): string {
  return tools
    .map((tool) => `- ${tool.name}: ${tool.description}`)
    .join("\n");
}
