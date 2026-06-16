import { z } from "zod";
import { validateFinalAnswer } from "./constraints.js";
import type { AgentProvider } from "./provider.js";
import type { ChatMessage } from "./protocol.js";
import { parseModelOutput } from "./protocol.js";
import {
  describeTools,
  executeTool,
  spikeTools,
  type AnyToolDefinition,
  type ToolResult,
} from "./tools.js";

export type RunSpikeOptions = {
  provider: AgentProvider;
  tools?: readonly AnyToolDefinition[];
  maxSteps?: number;
  userPrompt?: string;
};

export type RunSpikeResult = {
  answer: string;
  steps: SpikeStep[];
};

export type SpikeStep =
  | {
      type: "model_output";
      content: string;
    }
  | {
      type: "tool_result";
      result: ToolResult;
    }
  | {
      type: "validation_error";
      issues: string[];
    };

export async function runSpike(
  options: RunSpikeOptions,
): Promise<RunSpikeResult> {
  const tools = options.tools ?? spikeTools;
  const maxSteps = options.maxSteps ?? 3;
  const steps: SpikeStep[] = [];
  const messages: ChatMessage[] = [
    {
      role: "system",
      content: buildSystemPrompt(tools),
    },
    {
      role: "user",
      content:
        options.userPrompt ??
        "今なにをすべきか判断してください。必要ならtoolを呼んでください。",
    },
  ];

  for (let step = 0; step < maxSteps; step += 1) {
    const response = await options.provider.generate({ messages });
    steps.push({ type: "model_output", content: response.content });

    let output;
    try {
      output = parseModelOutput(response.content);
    } catch (error) {
      const issues = [`model output is not valid protocol JSON: ${formatError(error)}`];
      steps.push({ type: "validation_error", issues });
      messages.push({
        role: "user",
        content: validationMessage(issues),
      });
      continue;
    }

    if (output.type === "final") {
      const validation = validateFinalAnswer(output.answer);
      if (validation.ok) {
        return {
          answer: output.answer.trim(),
          steps,
        };
      }

      steps.push({ type: "validation_error", issues: validation.issues });
      messages.push({
        role: "user",
        content: validationMessage(validation.issues),
      });
      continue;
    }

    const toolResult = await executeTool(tools, output.name, output.input);
    steps.push({ type: "tool_result", result: toolResult });
    messages.push({
      role: "assistant",
      content: JSON.stringify(output),
    });
    messages.push({
      role: "user",
      content: `Tool result:\n${JSON.stringify(toolResult)}`,
    });
  }

  return {
    answer: "今日は小さく進めましょう。まず目の前の未完了タスクを確認してください。",
    steps,
  };
}

function buildSystemPrompt(
  tools: readonly AnyToolDefinition[],
): string {
  return `あなたは /now のための最小tool-call spikeです。
必ずJSONだけを返してください。説明文やMarkdownは返してはいけません。

toolを呼ぶ場合:
{"type":"tool_call","name":"get_fixture_tasks","input":{}}

最終回答する場合:
{"type":"final","answer":"短い日本語の一文"}

制約:
- final answer は日本語のみの短い一文
- 80文字以内
- Markdown禁止
- Toggl、タイマー、経過時間には言及しない
- 必要な情報が足りなければtoolを呼ぶ
- 同じtoolを不要に繰り返さない

利用可能なtool:
${describeTools(tools)}`;
}

function validationMessage(issues: string[]): string {
  return `前回の出力は無効です。次は必ずprotocolに合うJSONだけを返してください。\n${JSON.stringify({
    issues,
  })}`;
}

function formatError(error: unknown): string {
  if (error instanceof z.ZodError) {
    return error.issues.map((issue) => issue.message).join("; ");
  }

  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}
