import unittest
from datetime import datetime, timezone

from app.ai.prompt_builder import build_prompt


class BuildPromptTests(unittest.TestCase):
    def test_history_contains_only_provider_supported_fields(self):
        history = [
            {
                "role": "user",
                "content": "What did you build?",
                "created_at": datetime.now(timezone.utc),
            },
            {
                "role": "assistant",
                "content": "An AI resume assistant.",
                "created_at": datetime.now(timezone.utc),
            },
        ]

        messages = build_prompt({}, history, "Which technologies?")

        self.assertEqual(
            messages[2:4],
            [
                {"role": "user", "content": "What did you build?"},
                {"role": "assistant", "content": "An AI resume assistant."},
            ],
        )
        self.assertEqual(
            messages[-1],
            {"role": "user", "content": "Which technologies?"},
        )


if __name__ == "__main__":
    unittest.main()
