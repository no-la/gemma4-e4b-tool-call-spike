import type { ChatMessage } from "./protocol.js";

export type ProviderRequest = {
  messages: ChatMessage[];
};

export type ProviderResponse = {
  content: string;
};

export interface AgentProvider {
  generate(request: ProviderRequest): Promise<ProviderResponse>;
}

export type OllamaProviderOptions = {
  baseUrl?: string;
  model?: string;
  apiKey?: string;
};

export class OllamaProvider implements AgentProvider {
  private readonly baseUrl: string;
  private readonly model: string;
  private readonly apiKey?: string;

  constructor(options: OllamaProviderOptions = {}) {
    this.baseUrl =
      options.baseUrl ??
      process.env.SHIORI_MODEL_BASE_URL ??
      "http://localhost:11434";
    this.model =
      options.model ?? process.env.SHIORI_MODEL_NAME ?? "gemma4:e4b";
    this.apiKey = options.apiKey ?? process.env.SHIORI_MODEL_API_KEY;
  }

  async generate(request: ProviderRequest): Promise<ProviderResponse> {
    const headers: Record<string, string> = {
      "content-type": "application/json",
    };

    if (this.apiKey) {
      headers.authorization = `Bearer ${this.apiKey}`;
    }

    const response = await fetch(`${this.baseUrl.replace(/\/$/, "")}/api/chat`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: this.model,
        messages: request.messages,
        stream: false,
        format: "json",
        options: {
          temperature: 0,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(
        `Ollama request failed: ${response.status} ${response.statusText}`,
      );
    }

    const body = (await response.json()) as {
      message?: {
        content?: string;
      };
      response?: string;
    };

    const content = body.message?.content ?? body.response;
    if (!content) {
      throw new Error("Ollama response did not contain message content");
    }

    return { content };
  }
}

export class FixtureProvider implements AgentProvider {
  private index = 0;

  constructor(private readonly outputs: string[]) {}

  async generate(): Promise<ProviderResponse> {
    const content = this.outputs[this.index];
    this.index += 1;

    if (content === undefined) {
      throw new Error("FixtureProvider has no more outputs");
    }

    return { content };
  }
}
