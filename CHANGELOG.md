# Changelog

## 0.1.0

- First public version: modular prompt editing, paired negative fragments, seeded and interval selection, external groups and dynamic string joining.
- Add MIT license, AI disclosure, user documentation and package metadata.
- Update CI action versions.
- No functional changes from 0.0.10.

## 0.0.10

- Harden configuration validation and JSON errors.
- Prune deleted editor metadata and improve clipboard fallback.
- Expand regression tests.


## 0.0.9

- Remove unintended config input socket and reject connections to it.


## 0.0.8

- External groups with dynamic positive and negative STRING inputs.
- Stable socket identities, connection status and confirmation before removing linked inputs.


## 0.0.7

- Last execution preview and selected variant highlighting.
- Individual group JSON export and append import with fresh IDs.


## 0.0.6

- Stateless interval selection with external generation_index and stable base_seed.
- Export using node title; rename on successful import.


## 0.0.5

- Fixed toolbar, persistent textarea heights and collapse state, JSON file import/export.


## 0.0.4 — Inline Prompt Builder editor

Edit groups and variants directly in the node. JSON remains the serialized configuration. Raw JSON fallback is available.

## 0.0.3 (development)

- Add Prompt Builder core, versioned JSON configuration, seeded selection and debug output.
- Add initial unit tests.

## 0.0.2

- Dynamic String Join with expandable inputs and separator presets.

## 0.0.1

- Python and frontend smoke-test node.
