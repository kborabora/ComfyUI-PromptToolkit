import { app } from "../../../scripts/app.js";

app.registerExtension({
    name: "PromptToolkit.DynamicStringJoin",
    nodeCreated(node) {
        if (node.comfyClass !== "PromptToolkitDynamicStringJoin") return;
        let pending = false;
        function normalize() {
            pending = false;
            const slots = node.inputs ?? [];
            // Only remove trailing unused slots. Interior holes preserve link indices.
            const connected = (i) => node.isInputConnected?.(i) ?? (slots[i]?.link != null);
            while (slots.length > 1 && !connected(slots.length - 1) && !connected(slots.length - 2)) {
                node.removeInput(slots.length - 1);
            }
            if (!slots.length || connected(slots.length - 1)) {
                const max = slots.reduce((n, slot) => Math.max(n, Number(slot.name.match(/^text_(\d+)$/)?.[1] ?? 0)), 0);
                node.addInput("text_" + (max + 1), "STRING");
                const size = node.computeSize();
                node.setSize([Math.max(node.size[0], size[0]), Math.max(node.size[1], size[1])]);
            }
            node.setDirtyCanvas(true, true);
        }
        function schedule() {
            if (pending) return;
            pending = true;
            queueMicrotask(normalize);
        }
        const previous = node.onConnectionsChange;
        node.onConnectionsChange = function (...args) {
            const result = previous?.apply(this, args);
            schedule();
            return result;
        };
        const configure = node.onConfigure;
        node.onConfigure = function (...args) {
            const result = configure?.apply(this, args);
            schedule();
            return result;
        };
        schedule();
    },
});
