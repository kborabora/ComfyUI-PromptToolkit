import hashlib
import json
import random

MODES = ("single", "multi", "random_single", "random_multi", "random_range", "free_text")

def build(config, seed, positive_in="", negative_in=""):
    if not isinstance(config, dict) or config.get("version") != 1:
        raise ValueError("Expected configuration version 1")
    groups = config.get("groups", [])
    if not isinstance(groups, list):
        raise ValueError("groups must be a list")
    positive, negative = [positive_in], [negative_in]
    debug = {"seed": seed, "groups": []}
    ids = set()
    for group in groups:
        gid = group["id"]
        if not isinstance(gid, str) or not gid or gid in ids:
            raise ValueError("Group IDs must be unique nonempty strings")
        ids.add(gid)
        if not group.get("enabled", True):
            continue
        mode = group.get("mode", "multi")
        if mode not in MODES:
            raise ValueError(f"Unknown mode: {mode}")
        variants = group.get("variants", [])
        vids = [v["id"] for v in variants]
        if any(not isinstance(v, str) or not v for v in vids) or len(set(vids)) != len(vids):
            raise ValueError("Variant IDs must be unique nonempty strings")
        pool = [i for i, v in enumerate(variants) if v.get("selected", True)]
        rng = random.Random(int.from_bytes(hashlib.sha256(json.dumps([seed, gid]).encode()).digest(), "big"))
        if mode == "free_text":
            chosen = [{"id": "free_text", "positive": group.get("positive", ""), "negative": group.get("negative", "")}]
        else:
            if mode == "single":
                indices = pool[:1]
            elif mode == "multi":
                indices = pool
            else:
                if mode == "random_single":
                    count = 1
                elif mode == "random_multi":
                    count = group.get("count", 1)
                else:
                    low, high = group.get("min", 1), group.get("max", 1)
                    if type(low) is not int or type(high) is not int or not 0 <= low <= high:
                        raise ValueError("Invalid random range")
                    count = rng.randint(min(low, len(pool)), min(high, len(pool)))
                if type(count) is not int or count < 0:
                    raise ValueError("Invalid random count")
                indices = sorted(rng.sample(pool, min(count, len(pool))))
            chosen = [variants[i] for i in indices]
        for variant in chosen:
            positive.append(variant.get("positive", ""))
            negative.append(variant.get("negative", ""))
        debug["groups"].append({"id": gid, "name": group.get("name", gid), "mode": mode, "selected": chosen})
    def join(parts):
        result = []
        seen = set()
        for part in parts:
            if not isinstance(part, str):
                raise ValueError("Prompt fragments must be strings")
            if config.get("trim", True):
                part = part.strip()
            if not part or (config.get("deduplicate", False) and part in seen):
                continue
            seen.add(part)
            result.append(part)
        return config.get("separator", ", ").join(result)
    return join(positive), join(negative), json.dumps(debug, ensure_ascii=False, indent=2)

DEFAULT_CONFIG = json.dumps({"version": 1, "groups": [{"id": "pose", "name": "Pose", "mode": "random_single", "variants": [{"id": "standing", "positive": "standing", "negative": "sitting"}, {"id": "sitting", "positive": "sitting", "negative": "standing"}]}]}, indent=2)

class PromptBuilder:
    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {"config": ("STRING", {"multiline": True, "default": DEFAULT_CONFIG}), "seed": ("INT", {"default": 0, "min": 0, "max": 0xffffffffffffffff})}, "optional": {"positive_in": ("STRING", {"forceInput": True}), "negative_in": ("STRING", {"forceInput": True})}}
    RETURN_TYPES = ("STRING", "STRING", "STRING")
    RETURN_NAMES = ("positive", "negative", "debug_info")
    FUNCTION = "execute"
    CATEGORY = "PromptToolkit"
    def execute(self, config, seed, positive_in="", negative_in=""):
        return build(json.loads(config), seed, positive_in, negative_in)
