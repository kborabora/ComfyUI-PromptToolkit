import hashlib
import json
import random
import re

class ExternalInputs(dict):
    def __contains__(self, key):
        return super().__contains__(key) or (isinstance(key, str) and re.fullmatch(r"pt_ext_[0-9a-f]+_(positive|negative)", key) is not None)

    def __getitem__(self, key):
        if super().__contains__(key):
            return super().__getitem__(key)
        if key in self:
            return ("STRING", {"forceInput": True})
        raise KeyError(key)

    def get(self, key, default=None):
        return self[key] if key in self else default

def external_key(gid, side):
    return "pt_ext_" + gid.encode("utf-8").hex() + "_" + side

MODES = ("single", "multi", "random_single", "random_multi", "random_range", "free_text", "external")

def build(config, seed, positive_in="", negative_in="", generation_index=None, external_inputs=None):
    if not isinstance(config, dict) or config.get("version") != 1:
        raise ValueError("Expected configuration version 1")
    if not isinstance(config.get("separator", ", "), str):
        raise ValueError("separator must be a string")
    for key in ("trim", "deduplicate"):
        if key in config and type(config[key]) is not bool:
            raise ValueError(f"{key} must be boolean")
    groups = config.get("groups", [])
    if not isinstance(groups, list):
        raise ValueError("groups must be a list")
    positive, negative = [positive_in], [negative_in]
    base_seed = config.get("base_seed", 0)
    if type(base_seed) is not int or base_seed < 0:
        raise ValueError("Invalid base_seed")
    debug = {"seed": seed, "base_seed": base_seed, "generation_index": generation_index, "groups": []}
    ids = set()
    for group in groups:
        if not isinstance(group, dict):
            raise ValueError("Group must be an object")
        gid = group.get("id")
        if not isinstance(gid, str) or not gid or gid in ids:
            raise ValueError("Group IDs must be unique nonempty strings")
        ids.add(gid)
        if not group.get("enabled", True):
            continue
        mode = group.get("mode", "multi")
        if mode not in MODES:
            raise ValueError(f"Unknown mode: {mode}")
        variants = group.get("variants", [])
        if not isinstance(variants, list) or any(not isinstance(v, dict) for v in variants):
            raise ValueError("variants must be a list of objects")
        vids = [v.get("id") for v in variants]
        if any(not isinstance(v, str) or not v for v in vids) or len(set(vids)) != len(vids):
            raise ValueError("Variant IDs must be unique nonempty strings")
        pool = [i for i, v in enumerate(variants) if v.get("selected", True)]
        every = group.get("change_every", 1) if mode.startswith("random_") else 1
        if type(every) is not int or every < 0:
            raise ValueError("Invalid change_every")
        bucket = None
        material = [seed, gid]
        if every == 0:
            material = ["fixed", base_seed, gid]
        elif every > 1:
            if generation_index is None:
                raise ValueError(f"Group {gid}: connect generation_index for change_every > 1")
            bucket = generation_index // every
            material = ["interval", base_seed, gid, bucket]
        group_seed = int.from_bytes(hashlib.sha256(json.dumps(material).encode()).digest(), "big")
        rng = random.Random(group_seed)
        if mode == "external":
            inputs = external_inputs or {}
            chosen = [{"id": "external", **{side: inputs.get(external_key(gid, side), "") for side in ("positive", "negative")}}]
        elif mode == "free_text":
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
        debug["groups"].append({"id": gid, "name": group.get("name", gid), "mode": mode, "selected": chosen, "change_every": every, "bucket": bucket, "group_seed": str(group_seed)})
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
        return {"required": {"config": ("STRING", {"multiline": True, "default": DEFAULT_CONFIG}), "seed": ("INT", {"default": 0, "min": 0, "max": 0xffffffffffffffff})}, "optional": ExternalInputs({"positive_in": ("STRING", {"forceInput": True}), "negative_in": ("STRING", {"forceInput": True}), "generation_index": ("INT", {"forceInput": True, "min": 0, "max": 0xffffffffffffffff})})}
    RETURN_TYPES = ("STRING", "STRING", "STRING")
    RETURN_NAMES = ("positive", "negative", "debug_info")
    FUNCTION = "execute"
    CATEGORY = "PromptToolkit"
    def execute(self, config, seed, positive_in="", negative_in="", generation_index=None, **kwargs):
        try:
            parsed = json.loads(config)
        except (ValueError, TypeError) as exc:
            raise ValueError("Prompt Builder: invalid configuration JSON; check the JSON editor") from exc
        result = build(parsed, seed, positive_in, negative_in, generation_index, kwargs)
        return {"ui": {"prompt_toolkit": list(result)}, "result": result}
