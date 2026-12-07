import unittest
from nodes.string_join import DynamicStringJoin

class StringJoinTests(unittest.TestCase):
    def test_numeric_order(self):
        self.assertEqual(DynamicStringJoin().execute("Comma + space", "", True, True, True, text_10="C", text_2=" B ", text_1="A", text_3="A"), ("A, B, C",))

    def test_empty_and_custom(self):
        self.assertEqual(DynamicStringJoin().execute("Custom", "|", False, False, False, text_1=" A ", text_2="", text_3="B"), (" A ||B",))
