import { describe, expect, it } from "vitest";
import { executeTool, spikeTools } from "../../src/spike/tools.js";

describe("executeTool", () => {
  it("executes a known tool after validating input", async () => {
    await expect(
      executeTool(spikeTools, "get_fixture_tasks", {}),
    ).resolves.toMatchObject({
      ok: true,
      name: "get_fixture_tasks",
    });
  });

  it("rejects unknown tools", async () => {
    await expect(
      executeTool(spikeTools, "delete_everything", {}),
    ).resolves.toEqual({
      ok: false,
      name: "delete_everything",
      error: "Unknown tool: delete_everything",
    });
  });

  it("rejects invalid tool input", async () => {
    const result = await executeTool(spikeTools, "get_fixture_tasks", {
      includeDone: "yes",
    });

    expect(result.ok).toBe(false);
  });
});
