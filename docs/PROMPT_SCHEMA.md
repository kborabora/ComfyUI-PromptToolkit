# Prompt Builder configuration v1

Root: version (1), groups (array), separator (default comma + space), trim (true), deduplicate (false).
Group: id (unique stable string), name, enabled (true), mode, variants.
Variant: id (unique within group), positive, negative, selected (true).
Modes: single (first selected), multi (all selected), random_single, random_multi (count), random_range (min/max inclusive), free_text (group positive/negative).
Random counts are capped at the eligible pool size. Selection is without replacement; output follows variant order.
Empty fragments are omitted. External input precedes groups. Disabled groups are omitted.
change_every is deferred. JSON widget is temporary.
