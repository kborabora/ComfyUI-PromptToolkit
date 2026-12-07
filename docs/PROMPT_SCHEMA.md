# Prompt Builder configuration v1

Root: version (1), groups (array), separator (default comma + space), trim (true), deduplicate (false).
Group: id (unique stable string), name, enabled (true), mode, variants.
Variant: id (unique within group), positive, negative, selected (true).
Modes: single (first selected), multi (all selected), random_single, random_multi (count), random_range (min/max inclusive), free_text (group positive/negative).
Random counts are capped at the eligible pool size. Selection is without replacement; output follows variant order.
Empty fragments are omitted. External input precedes groups. Disabled groups are omitted.
change_every is deferred. JSON widget is temporary.

## Interval selection (0.0.6)

Root base_seed defaults to 0. Random groups accept change_every (default 1). 0 fixes selection using base_seed; 1 preserves original seed behavior; N > 1 uses base_seed and floor(generation_index/N). Connect an incrementing Seed starting at zero to generation_index for N > 1; missing counter raises an error. Export uses the node title, import renames the node from the filename. Base seed is included in JSON.

## 0.0.7

Preview displays the last execution received by the frontend, not a prediction. Group exports use {version: 1, kind: "prompt_toolkit_group", group: {...}}. Import appends a group with fresh IDs; the destination base_seed applies. Preview is transient and does not modify prompt configuration.

## External groups (0.0.8)

Mode `external` inserts optional positive and negative STRING inputs at the group position. Input keys use UTF-8 hex encoded group IDs, with visible labels based on group names. Disabled groups ignore text but retain links. Switching away removes sockets; existing variants remain in configuration. Imported individual groups receive fresh IDs. Full imports preserve links only for matching external group IDs. Unconnected inputs are empty.
