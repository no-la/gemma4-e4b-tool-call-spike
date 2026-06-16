import { createInterface } from "node:readline/promises";
import { OllamaProvider } from "./provider.js";
import { runSpike } from "./runner.js";

async function main() {
  const cli = parseCliArgs(process.argv.slice(2));
  if (cli.help) {
    console.log(helpText());
    return;
  }

  const stdinPrompt = await readStdinPrompt();
  const interactivePrompt = cli.interactive
    ? await askInteractivePrompt()
    : undefined;
  const userPrompt = cli.prompt ?? stdinPrompt ?? interactivePrompt;
  const provider = new OllamaProvider();
  const result = await runSpike({ provider, userPrompt });
  if (cli.debug) {
    console.error(JSON.stringify(result.steps, null, 2));
  }
  console.log(result.answer);
}

export type CliOptions = {
  debug: boolean;
  help: boolean;
  interactive: boolean;
  prompt?: string;
};

export function parseCliArgs(args: string[]): CliOptions {
  const positional: string[] = [];
  let debug = false;
  let help = false;
  let interactive = false;
  let prompt: string | undefined;

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];

    if (arg === "--debug") {
      debug = true;
      continue;
    }

    if (arg === "--help" || arg === "-h") {
      help = true;
      continue;
    }

    if (arg === "--interactive" || arg === "-i") {
      interactive = true;
      continue;
    }

    if (arg === "--prompt" || arg === "-p") {
      const value = args[index + 1];
      if (!value) {
        throw new Error(`${arg} requires a prompt value`);
      }
      prompt = value;
      index += 1;
      continue;
    }

    positional.push(arg);
  }

  const positionalPrompt = positional.join(" ").trim();
  return {
    debug,
    help,
    interactive,
    prompt: prompt ?? (positionalPrompt ? positionalPrompt : undefined),
  };
}

async function readStdinPrompt(): Promise<string | undefined> {
  if (process.stdin.isTTY) {
    return undefined;
  }

  const input = await readStream(process.stdin);
  const trimmed = input.trim();
  return trimmed ? trimmed : undefined;
}

async function readStream(stream: NodeJS.ReadableStream): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
  }
  return Buffer.concat(chunks).toString("utf8");
}

async function askInteractivePrompt(): Promise<string | undefined> {
  if (!process.stdin.isTTY) {
    return undefined;
  }

  const readline = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    const answer = await readline.question("今なにを判断しますか？ ");
    const trimmed = answer.trim();
    return trimmed ? trimmed : undefined;
  } finally {
    readline.close();
  }
}

function helpText(): string {
  return `Usage:
  bun run spike
  bun run spike -- "今なにをするべき？"
  bun run spike -- --prompt "次の予定までにできることは？"
  bun run spike -- --interactive
  echo "家の用事を優先したい" | bun run spike

Options:
  --debug       Print model outputs and tool results to stderr
  -i, --interactive  Ask for a human request in the terminal
  -p, --prompt  Prompt text to pass as the human request
  -h, --help    Show this help`;
}

if (import.meta.main) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
