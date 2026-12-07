"""ComfyUI-PromptToolkit."""
from .nodes.smoke_test import PromptToolkitTest

__version__ = "0.0.1"
WEB_DIRECTORY = "./web"

NODE_CLASS_MAPPINGS = {"PromptToolkitTest": PromptToolkitTest}
NODE_DISPLAY_NAME_MAPPINGS = {"PromptToolkitTest": "Prompt Toolkit Test"}

__all__ = ["NODE_CLASS_MAPPINGS", "NODE_DISPLAY_NAME_MAPPINGS", "WEB_DIRECTORY"]
