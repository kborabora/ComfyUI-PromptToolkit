# Prompt Builder configuration v1

The visual editor serializes its configuration as JSON. The schema version is independent of the package version.

## Root fields

| Field | Default | Meaning |
| --- | --- | --- |
| version | Required: 1 | Schema version |
| groups | [] | Ordered group objects |
| separator | ", " | Fragment separator |
| trim | true | Trim each fragment |
| deduplicate | false | Remove identical fragments per output |
| base_seed | 0 | Nonnegative integer for fixed and interval selection |

## Groups and variants

Each group has a unique nonempty string id, optional name, enabled (default true), mode (default multi), and variants (default []). Each variant has a nonempty string id unique within its group, positive and negative strings (default empty), and selected (default true).

| Mode | Additional fields and behavior |
| --- | --- |
| single | First selected variant |
| multi | All selected variants |
| random_single | One eligible variant |
| random_multi | count (default 1) |
| random_range | min and max (both default 1), inclusive |
| free_text | Group-level positive and negative strings |
| external | Dynamic optional positive and negative STRING inputs |

Random counts are nonnegative integers, capped at the eligible pool size. Selection is without replacement; output follows variant order. Disabled groups are omitted. Root external text precedes groups. Empty fragments are omitted.

## Randomization

Random groups accept change_every (default 1). Zero uses base_seed and group ID; one uses the input seed and group ID; N > 1 uses base_seed, group ID and floor(generation_index / N). The latter requires an external generation_index input. Group seeds derive from SHA-256 of serialized seed material. A new draw need not produce a different selection.

## External groups

Socket keys are pt_ext_ followed by the UTF-8 hexadecimal encoding of the group ID, then _positive or _negative. Labels derive from group names. Unconnected inputs contribute empty strings. Disabled groups retain connections. Switching modes removes external sockets but retains local variants.

## Serialization and preview

Full JSON exports contain configuration only, not workflow links or editor layout. Group exports have version: 1, kind: "prompt_toolkit_group", and group: the group object. Group imports append with fresh IDs and use the destination base_seed. Full imports preserve external links only for matching external group IDs. Workflow saves retain editor layout in node properties.

Preview displays the last execution received by the frontend and is transient. Debug output contains seed, base_seed, generation_index and enabled group records with selected fragments, change_every, bucket and group_seed.

The backend and visual editor validate configuration; their validation coverage is not identical.
