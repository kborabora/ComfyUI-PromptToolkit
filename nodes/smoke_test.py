class PromptToolkitTest:
    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {"text": ("STRING", {
            "default": "Hello from PromptToolkit!", "multiline": True
        })}}

    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("text",)
    FUNCTION = "execute"
    CATEGORY = "PromptToolkit"

    def execute(self, text):
        return (text,)
