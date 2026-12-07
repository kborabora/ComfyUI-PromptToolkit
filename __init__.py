"""ComfyUI-PromptToolkit."""
from .nodes.smoke_test import PromptToolkitTest
from .nodes.string_join import DynamicStringJoin
from .nodes.prompt_builder import PromptBuilder

__version__ = "0.0.10"
WEB_DIRECTORY = "./web"
NODE_CLASS_MAPPINGS = {"PromptToolkitTest": PromptToolkitTest, "PromptToolkitDynamicStringJoin": DynamicStringJoin, "PromptToolkitPromptBuilder": PromptBuilder}
NODE_DISPLAY_NAME_MAPPINGS = {"PromptToolkitTest": "Prompt Toolkit Test", "PromptToolkitDynamicStringJoin": "Dynamic String Join", "PromptToolkitPromptBuilder": "Prompt Builder"}
__all__ = ["NODE_CLASS_MAPPINGS", "NODE_DISPLAY_NAME_MAPPINGS", "WEB_DIRECTORY"]
