# Codex Notes

This repo is intended to become a standalone implementation of the `/now` behavior from `claude-discord-bridge`.

## Current Target

First implement a minimal Gemma 4 tool-call spike, not the full `/now` agent.
Do not add write tools until the read-only loop is stable and explicitly requested.

## Design Preferences

- TypeScript on Bun is preferred for this repo.
- Keep the core agent independent from Discord.
- Make model providers swappable.
- Start with a CLI for smoke testing before adding bot integration.
- Prefer small explicit tool modules over a large framework dependency.
- Use schema validation for tool inputs. If adding a dependency, prefer a common lightweight option such as `zod`.

## Current Spike

- Runtime: Bun.
- Test runner: Vitest.
- Schema validation: zod.
- Inference server: Ollama.
- First model target: `gemma4:e4b`.
- Provider protocol: Ollama HTTP API, with config kept close to OpenAI-compatible shape where practical.
- Do not rely on native function calling first; use a JSON tool protocol.
- Keep spike code isolated under `src/spike/`.
- The spike only needs read-only fixture tools: `get_current_time` and `get_fixture_tasks`.

## Spike Success Criteria

- Gemma 4 E4B calls `get_fixture_tasks`.
- Tool input is validated with zod.
- Tool result is returned to the model.
- The model reaches a short Japanese final answer.
- The final answer does not mention Toggl, timer, or elapsed time.
- Max loop steps prevent infinite tool calls.

## Important Behavior To Preserve

- The answer should be short Japanese prose.
- Do not mention Toggl directly in the final answer.
- Use calendar, tasks, Obsidian notes, and recent RAG notes to judge urgency.
- Missing API data should not crash the whole run unless all useful context is unavailable.

## Suggested First Task

Scaffold the Bun + TypeScript project and implement the tool-call spike:

1. `src/spike/` JSON tool protocol
2. Ollama provider for `gemma4:e4b`
3. read-only `get_current_time` and `get_fixture_tasks`
4. `bun run spike`
5. Vitest tests for tool validation and final-answer constraints

After the spike is proven, expand toward the read-only `/now` agent and port the real API clients from `claude-discord-bridge`.
