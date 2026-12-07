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

if __name__ == "__main__":
    unittest.main()
