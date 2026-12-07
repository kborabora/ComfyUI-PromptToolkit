import unittest
from nodes.prompt_builder import build

class PromptBuilderTests(unittest.TestCase):
    def test_modes(self):
        group = {"id": "pose", "variants": [{"id": "a", "positive": "A", "negative": "not A"}, {"id": "b", "positive": "B", "negative": "not B"}]}
        config = {"version": 1, "groups": [group]}
        for mode in ("single", "multi", "random_single", "random_multi", "random_range"):
            group.update(mode=mode, count=1, min=1, max=1)
            result = build(config, 42)
            self.assertEqual(result, build(config, 42))
            if mode == "multi":
                self.assertEqual(result[:2], ("A, B", "not A, not B"))
            else:
                self.assertIn(result[:2], [("A", "not A"), ("B", "not B")])
        group.update(mode="free_text", positive="X", negative="Y")
        self.assertEqual(build(config, 0, "base")[:2], ("base, X", "Y"))
        group["enabled"] = False
        self.assertEqual(build(config, 0)[:2], ("", ""))

    def test_external(self):
        from nodes.prompt_builder import external_key, PromptBuilder
        import json
        g = {"id": "scene-ü", "mode": "external"}
        config = {"version": 1, "groups": [{"id":"a","mode":"free_text","positive":"A"}, g, {"id":"b","mode":"free_text","positive":"B"}]}
        inputs = {external_key(g["id"], "positive"): "X", external_key(g["id"], "negative"): "Y"}
        self.assertEqual(build(config, 0, external_inputs=inputs)[:2], ("A, X, B", "Y"))
        self.assertEqual(build(config, 0)[:2], ("A, B", ""))
        self.assertEqual(PromptBuilder().execute(json.dumps(config), 0, **inputs)["result"][:2], ("A, X, B", "Y"))
        optional = PromptBuilder.INPUT_TYPES()["optional"]
        self.assertIn("positive_in", optional)
        self.assertIn(next(iter(inputs)), optional)
        g["enabled"] = False
        self.assertEqual(build(config, 0, external_inputs=inputs)[:2], ("A, B", ""))

    def test_invalid_config(self):
        from nodes.prompt_builder import PromptBuilder
        for config in ({"version":1,"separator":42}, {"version":1,"groups":[None]}, {"version":1,"groups":[{"id":"x","variants":[{}]}]}):
            with self.assertRaises(ValueError):
                build(config, 0)
        with self.assertRaisesRegex(ValueError, "invalid configuration JSON"):
            PromptBuilder().execute("not JSON", 0)

    def test_join_rules(self):
        config = {"version":1,"separator":" / ","deduplicate":True,"groups":[{"id":"a","mode":"multi","variants":[{"id":"1","positive":" A "},{"id":"2","positive":"A"},{"id":"3","positive":"B","selected":False}]}]}
        self.assertEqual(build(config,0,"X")[:2], ("X / A",""))

    def test_intervals(self):
        import json
        groups = [{"id": str(n), "mode": "random_single", "change_every": n,
                   "variants": [{"id": str(i), "positive": str(i)} for i in range(20)]}
                  for n in (0, 1, 5, 10)]
        config = {"version": 1, "base_seed": 42, "groups": groups}
        rows = [json.loads(build(config, i+100, generation_index=i)[2])["groups"] for i in range(21)]
        for j, n in enumerate((0, 1, 5, 10)):
            for i in range(1, 21):
                self.assertEqual(rows[i][j]["group_seed"] == rows[i-1][j]["group_seed"], n == 0 or (n > 1 and i % n != 0))
        with self.assertRaises(ValueError):
            build(config, 0)

if __name__ == "__main__":
    unittest.main()
