import { describe, expect, it } from "vitest";
import { validateFinalAnswer } from "../../src/spike/constraints.js";

describe("validateFinalAnswer", () => {
  it("accepts a short Japanese answer", () => {
    expect(
      validateFinalAnswer("まず家賃の振込を片付けましょう。").ok,
    ).toBe(true);
  });

  it("rejects forbidden timer details", () => {
    expect(validateFinalAnswer("タイマーの経過時間を見ましょう。").ok).toBe(
      false,
    );
  });

  it("rejects Markdown", () => {
    expect(validateFinalAnswer("- まず家賃の振込").ok).toBe(false);
  });
});
