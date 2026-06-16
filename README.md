# Gemma Tool-Call Spike

This tag preserves a successful spike for a minimal local agent loop using Gemma 4 E4B through Ollama.

## Table of Contents

- [English](#english)
  - [Goal](#goal)
  - [Stack](#stack)
  - [Protocol](#protocol)
  - [Tools](#tools)
  - [How to Run](#how-to-run)
  - [What Was Verified](#what-was-verified)
  - [What Was Not Verified](#what-was-not-verified)
- [日本語](#日本語)
  - [目的](#目的)
  - [構成](#構成)
  - [プロトコル](#プロトコル)
  - [ツール](#ツール)
  - [実行方法](#実行方法)
  - [確認できたこと](#確認できたこと)
  - [まだ確認していないこと](#まだ確認していないこと)

## English

### Goal

This spike answers one practical question:

```text
Can Gemma 4 E4B running through Ollama emit a valid JSON tool call,
receive the tool result, and then produce a short Japanese final answer?
```

The answer from this spike is yes. The core control loop is viable enough to move on to a production-shaped MVP.

### Stack

- Runtime: Bun
- Language: TypeScript
- Test runner: Vitest
- Tool input validation: zod
- Inference server: Ollama
- Model: `gemma4:e4b`

### Protocol

The spike does not rely on native function calling. The model is asked to return one of two JSON objects.

Tool call:

```json
{
  "type": "tool_call",
  "name": "get_fixture_tasks",
  "input": {}
}
```

Final answer:

```json
{
  "type": "final",
  "answer": "まず締切の近いタスクを確認しましょう。"
}
```

The runner parses the JSON, validates tool input with zod, executes the selected tool, sends the tool result back to the model, and stops when a valid final answer is returned.

### Tools

- `get_current_time`
- `get_fixture_tasks`

### How to Run

Start Ollama and make sure `gemma4:e4b` is available:

```sh
ollama pull gemma4:e4b
ollama run gemma4:e4b
```

Install dependencies:

```sh
bun install
```

Run the spike:

```sh
bun run spike
```

Pass a human request:

```sh
bun run spike -- "今日は家の用事を優先したい。何からやる？"
bun run spike -- --prompt "次の予定までにできることは？"
echo "短時間で終わることを優先したい" | bun run spike
```

Ask for a request interactively:

```sh
bun run spike -- --interactive
```

Show model outputs and tool results:

```sh
bun run spike -- --debug
```

Run checks:

```sh
bun run typecheck
bun run test
```

### What Was Verified

- Gemma 4 E4B can emit the expected JSON tool-call protocol.
- The runner can parse model output, validate tool input with zod, execute the selected tool, and return the tool result to the model.
- Gemma 4 E4B can produce a short Japanese final answer after receiving tool results.
- Tool selection works for at least two tools:
  - "今何時？" caused `get_current_time` to be called.
  - "何からやる？" caused `get_fixture_tasks` to be called.
- Human input can be provided through positional CLI arguments, `--prompt`, stdin, or `--interactive`.
- `bun run typecheck` and `bun run test` passed for this spike.

Observed runs on the spike machine:

```text
bun run spike -- --debug "今何時？"
...
{
  "type": "tool_call",
  "name": "get_current_time",
  "input": {}
}
...
{
  "type": "final",
  "answer": "現在時刻は2026年6月17日 0時40分56秒です"
}
```

```text
bun run spike -- --debug "何からやる？"
...
{
  "type": "tool_call",
  "name": "get_fixture_tasks",
  "input": {}
}
...
{
  "type": "final",
  "answer": "今日中に「家賃の振込」と「歯医者に電話する」を優先して行うのが良いでしょう。"
}
```

### What Was Not Verified

- Real Google Calendar, Google Tasks, Obsidian, Toggl, or RAG integrations.
- Final `/now` answer quality against real personal context.
- Discord integration.
- Write tools or confirmation flows.
- Native function calling.

## 日本語

### 目的

この spike で確認したかったことは、かなり具体的にはこれ。

```text
Ollama 経由で動かした Gemma 4 E4B が、有効な JSON tool call を返し、
tool result を受け取ったあと、短い日本語の final answer を返せるか。
```

この spike では、これは成立した。MVP 本番実装に進むための最低限の制御ループは確認できた。

### 構成

- Runtime: Bun
- Language: TypeScript
- Test runner: Vitest
- Tool input validation: zod
- Inference server: Ollama
- Model: `gemma4:e4b`

### プロトコル

native function calling には依存しない。モデルには、次のどちらかの JSON を返させる。

tool call:

```json
{
  "type": "tool_call",
  "name": "get_fixture_tasks",
  "input": {}
}
```

final answer:

```json
{
  "type": "final",
  "answer": "まず締切の近いタスクを確認しましょう。"
}
```

runner は JSON を parse し、zod で tool input を検証し、選ばれた tool を実行する。その tool result をモデルに返し、valid な final answer が返ったら終了する。

### ツール

- `get_current_time`
- `get_fixture_tasks`

### 実行方法

Ollama を起動し、`gemma4:e4b` を使える状態にする。

```sh
ollama pull gemma4:e4b
ollama run gemma4:e4b
```

依存を入れる。

```sh
bun install
```

spike を実行する。

```sh
bun run spike
```

人間の入力を渡す。

```sh
bun run spike -- "今日は家の用事を優先したい。何からやる？"
bun run spike -- --prompt "次の予定までにできることは？"
echo "短時間で終わることを優先したい" | bun run spike
```

対話的に入力する。

```sh
bun run spike -- --interactive
```

model output と tool result を見る。

```sh
bun run spike -- --debug
```

検証を実行する。

```sh
bun run typecheck
bun run test
```

### 確認できたこと

- Gemma 4 E4B が期待した JSON tool-call protocol を返せた
- runner 側で JSON parse、zod validation、tool 実行、tool result の返却ができた
- tool result を渡したあと、短い日本語の final answer まで戻れた
- tool の使い分けもできた
  - 「今何時？」では `get_current_time` を呼んだ
  - 「何からやる？」では `get_fixture_tasks` を呼んだ
- 人間の入力を CLI 引数、`--prompt`、stdin、`--interactive` から渡せた
- `bun run typecheck` と `bun run test` が通った

実機での `--debug` 出力の例。

```text
bun run spike -- --debug "今何時？"
...
{
  "type": "tool_call",
  "name": "get_current_time",
  "input": {}
}
...
{
  "type": "final",
  "answer": "現在時刻は2026年6月17日 0時40分56秒です"
}
```

```text
bun run spike -- --debug "何からやる？"
...
{
  "type": "tool_call",
  "name": "get_fixture_tasks",
  "input": {}
}
...
{
  "type": "final",
  "answer": "今日中に「家賃の振込」と「歯医者に電話する」を優先して行うのが良いでしょう。"
}
```

### まだ確認していないこと

- Google Calendar、Google Tasks、Obsidian、Toggl、RAG の実連携
- 実際の個人文脈を使った `/now` の回答品質
- Discord 連携
- write tool や confirmation flow
- native function calling
