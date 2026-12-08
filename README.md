# ComfyUI-PromptToolkit

[![Tests](https://github.com/kborabora/ComfyUI-PromptToolkit/actions/workflows/tests.yml/badge.svg)](https://github.com/kborabora/ComfyUI-PromptToolkit/actions/workflows/tests.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Build modular, reusable positive and negative prompts directly inside ComfyUI. Combine character descriptions, poses, outfits, environments and styles without rewriting your entire prompt for every generation.

PromptToolkit provides two main nodes: **Prompt Builder** and **Dynamic String Join**. Both work with STRING values rather than model-specific conditioning, so they can be used with workflows that accept text prompts.

**Status:** First public version (0.1.0). Tested with ComfyUI 0.47.0 and frontend 1.59.15. Other versions have not been systematically tested.

## Features

- Inline visual editor with named, reorderable prompt groups and variants.
- Paired positive and negative fragments selected together.
- Manual selection, random selection and fixed or interval-based randomization.
- Dynamic external STRING inputs for individual groups.
- Last-execution preview, selected-variant highlighting and JSON debug output.
- Import/export entire configurations or individual reusable groups.
- Dynamic string concatenation with configurable separators.
- No additional Python dependencies.

## Installation

Open a terminal in your ComfyUI installation's custom_nodes directory:

```bash
git clone https://github.com/kborabora/ComfyUI-PromptToolkit.git
```

Restart ComfyUI and refresh the browser. Find the nodes in the **PromptToolkit** category or search by their names.

For ComfyUI Portable, use the custom_nodes directory inside its ComfyUI folder.

### Updating

```bash
cd ComfyUI-PromptToolkit
git pull
```

Run these commands from custom_nodes, then restart ComfyUI and refresh the browser.

## Prompt Builder

### Quick start

1. Add a Prompt Builder node.
2. Create groups such as Character, Pose, Outfit and Environment.
3. Add positive fragments and, optionally, matching negative fragments using the minus button.
4. Select a mode for each group and enable the variants you want to use.
5. Connect the positive and negative STRING outputs to the text inputs of your prompt encoders. Convert text widgets to inputs if necessary.
6. Queue a generation. Open Preview to inspect the actual result.

### Group modes

| Mode | Behavior |
| --- | --- |
| single | Uses the first selected variant. The visual editor allows one active variant. |
| multi | Uses all selected variants in their listed order. |
| random_single | Randomly chooses one eligible variant. |
| random_multi | Randomly chooses a specified number of eligible variants. |
| random_range | Randomly chooses a number between the inclusive minimum and maximum. |
| free_text | Uses one editable positive/negative text pair without variant selection. |
| external | Uses two optional STRING inputs instead of local variants. |

Unchecked variants are excluded from selection. Disabled groups contribute neither positive nor negative text. Random selection is without replacement; chosen fragments retain their original list order. Counts are capped at the number of eligible variants. An empty eligible pool contributes no fragments.

### Inputs and outputs

| Input | Purpose |
| --- | --- |
| seed | Seed for random groups using Change every = 1. |
| positive_in | Optional text prepended to the positive prompt. |
| negative_in | Optional text prepended to the negative prompt. |
| generation_index | Optional generation counter, required for enabled random groups with Change every > 1. |
| Group-specific inputs | Created dynamically for external groups. |

The internal config widget stores the JSON configuration and is normally hidden by the visual editor.

| Output | Type | Purpose |
| --- | --- | --- |
| positive | STRING | Combined positive prompt. |
| negative | STRING | Combined negative prompt. |
| debug_info | STRING | JSON containing seeds, group selections and interval information. |

### Global settings

| Setting | Default | Purpose |
| --- | --- | --- |
| Separator | Comma + space | Text inserted between fragments. |
| Trim | On | Removes leading and trailing whitespace from each fragment. |
| Dedup | Off | Removes identical complete fragments, keeping the first occurrence. |
| Base seed | 0 | Stable seed for fixed and interval-based random groups. |

Empty fragments are omitted. Deduplication is applied separately to positive and negative prompts; it does not parse individual comma-separated tags.

### Controlled randomization

Each random group has its own **Change every** setting.

| Value | Behavior |
| --- | --- |
| 0 | Fixed selection based on Base seed and group ID. |
| 1 | Selection based on the current seed and group ID. |
| N > 1 | Selection based on Base seed, group ID and floor(generation_index / N). |

For ordinary randomization, connect a changing seed to Prompt Builder. To coordinate it with image generation, share that seed with your sampler.

For interval-based selection, use a separate incrementing INT source starting at zero and connect it to generation_index. Keep Base seed unchanged. The counter must advance once per queued generation; it is not maintained internally by Prompt Builder.

Example:

| Group | Change every |
| --- | ---: |
| Character | 0 |
| Pose | 1 |
| Outfit | 5 |
| Environment | 10 |

With a counter starting at zero, Outfit uses the same random draw for indices 0–4, then 5–9, and so on. Environment uses intervals of ten. A new draw can select the same variant again; a different result is not guaranteed. Changing the eligible variants or group IDs can also change selections.

### External groups

Set a group to external to create two STRING sockets labeled with the group name: one positive and one negative.

- Connect outputs from other Prompt Builders, text nodes or compatible random-choice nodes.
- Text is inserted at the group's position rather than prepended to the entire prompt.
- Unconnected sockets contribute empty text.
- Renaming or moving a group preserves its connections.
- Disabling a group ignores its text without removing connections.
- Copying a group creates independent sockets.
- Switching away from external removes its sockets, with confirmation when links exist. Existing local variants are retained.

Deleting an external group removes its sockets and links.

### Preview and editing

Preview shows the **last execution**, not a prediction of the next random selection. Positive, Negative and Debug tabs expose the actual returned values. Selected variants are highlighted in the editor. Results can be copied to the clipboard.

The editor supports group and variant reordering, duplication, deletion, collapsing groups and expanding negative fields. The JSON button exposes the underlying configuration for advanced editing.

### Saving and sharing

Workflow saves retain the configuration, external connections and editor layout settings such as collapsed groups and text field heights.

- **Export:** saves the entire prompt configuration as JSON, using the node title as the filename.
- **Export group:** saves a single group for reuse.
- **Import:** accepts either format. A full configuration replaces the current configuration after confirmation and renames the node from the filename. A group file appends a new group with fresh IDs.

JSON exports are not complete ComfyUI workflows: they do not include graph connections or editor layout. Imported individual groups use the destination Base seed and new IDs, so random selections may differ. Full imports preserve external links only where matching external group IDs remain.

### Example: reusable character prompt

Create a free_text Character group with positive text "adult elven sorceress, silver hair" and negative text "short hair". Add a random_single Pose group with these variants:

| Positive | Negative |
| --- | --- |
| standing | sitting |
| sitting | standing |

Add a multi Style group with "dark fantasy" and "detailed clothing". One possible result is:

**Positive:** adult elven sorceress, silver hair, standing, dark fantasy, detailed clothing

**Negative:** short hair, sitting

The character and style remain reusable while the pose changes according to the seed.

## Dynamic String Join

Combine any number of STRING inputs into a single text output.

1. Add Dynamic String Join.
2. Connect a STRING output to text_1. A spare input appears automatically.
3. Connect additional strings and select the desired separator.

Inputs are joined in numeric order (text_1, text_2, …, text_10), not connection order. Disconnected interior slots are retained to preserve existing links.

| Setting | Purpose |
| --- | --- |
| separator | Comma, Comma + space, Space, Newline, Double newline, None or Custom. |
| custom_separator | Separator used when Custom is selected. |
| trim | Strip surrounding whitespace from each fragment. |
| ignore_empty | Skip empty fragments after optional trimming. |
| deduplicate | Keep only the first occurrence of identical fragments. |

Example: connecting "silver hair", "violet eyes" and "dark robes" with Comma + space produces "silver hair, violet eyes, dark robes".

## Troubleshooting

- **Nodes or editor missing:** restart ComfyUI, refresh the browser and check the server/browser console for extension errors.
- **Interval mode reports a missing generation_index:** connect an incrementing INT source or use Change every = 0 or 1.
- **Preview seems outdated:** it reflects the last execution received by the frontend, not unsaved edits or future selections.
- **Invalid configuration:** check the JSON editor or imported file. See the [configuration schema](docs/PROMPT_SCHEMA.md).

## Development

Run Python unit tests from the repository root:

```bash
python -m unittest discover -s tests -v
```

GitHub Actions runs unit tests and JavaScript syntax checks. These checks do not replace interactive ComfyUI testing. The Prompt Toolkit Test node is a development smoke-test utility.

See [CHANGELOG.md](CHANGELOG.md) for version history.

## AI-generated code disclosure

This project was developed collaboratively by a human and an AI.

- **Project concept, requirements, feature design, and practical testing:** kborabora.
- **Code generation, implementation, code review, and documentation:** OpenAI ChatGPT.

The source code is predominantly AI-generated under human direction, with iterative feedback and real-world testing in ComfyUI.

AI involvement is explicitly disclosed in the interest of transparency.

The project is released under the MIT License.

## License

[MIT License](LICENSE) — Copyright (c) 2026 kborabora.
