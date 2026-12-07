"""ComfyUI-PromptToolkit: initial smoke-test node."""

__version__ = "0.0.1"


class PromptToolkitTest:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "text": ("STRING", {"default": "Hello from PromptToolkit!", "multiline": True}),
            }
        }

    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("text",)
    FUNCTION = "execute"
    CATEGORY = "PromptToolkit"

    def execute(self, text):
        return (text,)


NODE_CLASS_MAPPINGS = {
    "PromptToolkitTest": PromptToolkitTest,
}

NODE_DISPLAY_NAME_MAPPINGS = {
    "PromptToolkitTest": "Prompt Toolkit Test",
}
