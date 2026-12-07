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
