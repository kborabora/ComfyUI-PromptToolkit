# ComfyUI-PromptToolkit

Modular prompt builder and dynamic string utilities for ComfyUI.

Early development (0.0.1). No additional Python dependencies.

## Installation

From ComfyUI/custom_nodes:

```sh
git clone https://github.com/kborabora/ComfyUI-PromptToolkit.git
```

Restart ComfyUI. Add **Prompt Toolkit Test** from the PromptToolkit category.
A title ending in **[JS OK]** on a newly added node confirms the frontend hook ran.
Connect its output to a text display node to verify execution.

## Update

Run `git pull` inside the cloned repository, restart ComfyUI and refresh the browser.

## Roadmap

- 0.0.1: Python and JavaScript smoke tests.
- 0.0.2: Dynamic String Join.
- 0.0.3: Prompt Builder core.
- 0.0.4: Prompt Builder interface.
- 0.0.5: Serialization and randomization.
- 0.1.0: First working release.

License not yet selected.
