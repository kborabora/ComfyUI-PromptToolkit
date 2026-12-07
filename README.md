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
