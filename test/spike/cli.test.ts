import { describe, expect, it } from "vitest";
import { parseCliArgs } from "../../src/spike/cli.js";

describe("parseCliArgs", () => {
  it("uses a positional prompt", () => {
    expect(parseCliArgs(["今", "なにする？"])).toEqual({
      debug: false,
      help: false,
      interactive: false,
      prompt: "今 なにする？",
    });
  });

  it("uses --prompt over positional arguments", () => {
    expect(parseCliArgs(["--prompt", "予定前にできること", "ignored"])).toEqual({
      debug: false,
      help: false,
      interactive: false,
      prompt: "予定前にできること",
    });
  });

  it("parses debug and help flags", () => {
    expect(parseCliArgs(["--debug", "--help", "--interactive"])).toEqual({
      debug: true,
      help: true,
      interactive: true,
      prompt: undefined,
    });
  });

  it("requires a value for --prompt", () => {
    expect(() => parseCliArgs(["--prompt"])).toThrow(
      "--prompt requires a prompt value",
    );
  });
});
