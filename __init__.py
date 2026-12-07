"""ComfyUI-PromptToolkit."""
from .nodes.smoke_test import PromptToolkitTest
from .nodes.string_join import DynamicStringJoin

__version__ = "0.0.2"
WEB_DIRECTORY = "./web"
NODE_CLASS_MAPPINGS = {"PromptToolkitTest": PromptToolkitTest, "PromptToolkitDynamicStringJoin": DynamicStringJoin}
NODE_DISPLAY_NAME_MAPPINGS = {"PromptToolkitTest": "Prompt Toolkit Test", "PromptToolkitDynamicStringJoin": "Dynamic String Join"}
__all__ = ["NODE_CLASS_MAPPINGS", "NODE_DISPLAY_NAME_MAPPINGS", "WEB_DIRECTORY"]
