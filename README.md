# ComfyUI-PromptToolkit

## 0.0.4 — Inline Prompt Builder editor

Edit groups and variants directly in the node. JSON remains the serialized configuration. Raw JSON fallback is available.

Modular prompt builder and dynamic string utilities for ComfyUI.

Development version 0.0.2. No additional Python dependencies.

Clone into ComfyUI/custom_nodes, restart ComfyUI and refresh the browser.
Update with git pull.

## Dynamic String Join

Connect STRING outputs to text_1, text_2, etc. A spare input is added automatically.
Inputs are joined in numeric order. Select a separator preset or Custom.
Trim, ignore_empty and deduplicate control processing. Interior disconnected slots are retained to preserve link indices.

## Roadmap

- 0.0.1: Python and JavaScript smoke tests.
- 0.0.2: Dynamic String Join.
- 0.0.3: Prompt Builder core.
- 0.0.4: Prompt Builder interface.
- 0.0.5: Serialization and randomization.
- 0.1.0: First working release.

License not yet selected.

## 0.0.5

The toolbar stays visible while scrolling. Field heights and collapsed groups are stored in workflow node properties. Import/Export transfers prompt configuration as JSON (not layout).

## Interval selection (0.0.6)

Root base_seed defaults to 0. Random groups accept change_every (default 1). 0 fixes selection using base_seed; 1 preserves original seed behavior; N > 1 uses base_seed and floor(generation_index/N). Connect an incrementing Seed starting at zero to generation_index for N > 1; missing counter raises an error. Export uses the node title, import renames the node from the filename. Base seed is included in JSON.

## 0.0.7

Preview displays the last execution received by the frontend, not a prediction. Group exports use {version: 1, kind: "prompt_toolkit_group", group: {...}}. Import appends a group with fresh IDs; the destination base_seed applies. Preview is transient and does not modify prompt configuration.

## External groups (0.0.8)

Mode `external` inserts optional positive and negative STRING inputs at the group position. Input keys use UTF-8 hex encoded group IDs, with visible labels based on group names. Disabled groups ignore text but retain links. Switching away removes sockets; existing variants remain in configuration. Imported individual groups receive fresh IDs. Full imports preserve links only for matching external group IDs. Unconnected inputs are empty.

## AI-generated code disclosure

This project was developed collaboratively by a human and an AI.

- **Project concept, requirements, feature design, and practical testing:** kborabora.
- **Code generation, implementation, code review, and documentation:** OpenAI ChatGPT.

The source code is predominantly AI-generated under human direction, with iterative feedback and real-world testing in ComfyUI.

AI involvement is explicitly disclosed in the interest of transparency.

The project is released under the MIT License.

See [LICENSE](LICENSE) for the full license text.
