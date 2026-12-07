import re

SEPARATORS = {"Comma": ",", "Comma + space": ", ", "Space": " ", "Newline": "\n", "Double newline": "\n\n", "None": ""}

class StringInputs(dict):
    def __contains__(self, key):
        return isinstance(key, str) and re.fullmatch(r"text_[1-9][0-9]*", key) is not None

    def __getitem__(self, key):
        if key in self:
            return ("STRING", {"forceInput": True})
        raise KeyError(key)

    def get(self, key, default=None):
        return self[key] if key in self else default

class DynamicStringJoin:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "separator": (list(SEPARATORS) + ["Custom"], {"default": "Comma + space"}),
                "custom_separator": ("STRING", {"default": ""}),
                "trim": ("BOOLEAN", {"default": True}),
                "ignore_empty": ("BOOLEAN", {"default": True}),
                "deduplicate": ("BOOLEAN", {"default": False}),
            },
            "optional": StringInputs({"text_1": ("STRING", {"forceInput": True})}),
        }

    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("text",)
    FUNCTION = "execute"
    CATEGORY = "PromptToolkit"

    def execute(self, separator, custom_separator, trim, ignore_empty, deduplicate, **kwargs):
        parts = []
        seen = set()
        keys = sorted((k for k in kwargs if k in StringInputs()), key=lambda k: int(k[5:]))
        for key in keys:
            value = kwargs[key]
            if not isinstance(value, str):
                raise TypeError(f"{key} must be STRING")
            if trim:
                value = value.strip()
            if ignore_empty and not value:
                continue
            if deduplicate and value in seen:
                continue
            seen.add(value)
            parts.append(value)
        delimiter = custom_separator if separator == "Custom" else SEPARATORS[separator]
        return (delimiter.join(parts),)
