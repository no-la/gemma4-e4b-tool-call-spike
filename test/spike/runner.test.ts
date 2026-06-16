import { describe, expect, it } from "vitest";
import { FixtureProvider } from "../../src/spike/provider.js";
import { runSpike } from "../../src/spike/runner.js";

describe("runSpike", () => {
  it("runs a tool loop and reaches a final answer", async () => {
    const result = await runSpike({
      provider: new FixtureProvider([
        '{"type":"tool_call","name":"get_fixture_tasks","input":{}}',
        '{"type":"final","answer":"まず家賃の振込を片付けましょう。"}',
      ]),
    });

    expect(result.answer).toBe("まず家賃の振込を片付けましょう。");
    expect(result.steps.some((step) => step.type === "tool_result")).toBe(true);
  });

  it("feeds validation errors back to the provider", async () => {
    const result = await runSpike({
      provider: new FixtureProvider([
        "not json",
        '{"type":"final","answer":"まず家賃の振込を片付けましょう。"}',
      ]),
    });

    expect(result.answer).toBe("まず家賃の振込を片付けましょう。");
    expect(result.steps.some((step) => step.type === "validation_error")).toBe(
      true,
    );
  });

  it("falls back after max steps", async () => {
    const result = await runSpike({
      maxSteps: 1,
      provider: new FixtureProvider([
        '{"type":"tool_call","name":"get_fixture_tasks","input":{}}',
      ]),
    });

    expect(result.answer).toContain("小さく進めましょう");
  });
});
