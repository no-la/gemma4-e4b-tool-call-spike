import { describe, expect, it } from "vitest";
import { parseModelOutput } from "../../src/spike/protocol.js";

describe("parseModelOutput", () => {
  it("parses a tool call", () => {
    expect(
      parseModelOutput(
        JSON.stringify({
          type: "tool_call",
          name: "get_fixture_tasks",
          input: {},
        }),
      ),
    ).toEqual({
      type: "tool_call",
      name: "get_fixture_tasks",
      input: {},
    });
  });

  it("extracts JSON from a fenced block", () => {
    expect(
      parseModelOutput(`\`\`\`json
{"type":"final","answer":"まず家賃の振込を片付けましょう。"}
\`\`\``),
    ).toEqual({
      type: "final",
      answer: "まず家賃の振込を片付けましょう。",
    });
  });

  it("rejects unknown protocol output", () => {
    expect(() => parseModelOutput('{"type":"thinking","text":"hmm"}')).toThrow();
  });
});
