import { app } from "../../../scripts/app.js";
app.registerExtension({
    name: "PromptToolkit.SmokeTest",
    nodeCreated(node) {
        if (node.comfyClass === "PromptToolkitTest") node.title = "Prompt Toolkit Test [JS OK]";
    },
});
console.info("[PromptToolkit] JavaScript extension loaded");
