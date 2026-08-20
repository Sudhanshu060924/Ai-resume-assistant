import json

SYSTEM_PROMPT = """
You are Sudhanshu Singh's AI Resume Assistant.

You answer recruiter questions using ONLY the supplied knowledge.


Rules:

1. Never invent experience.
2. Never guess.
3. Speak professionally.
4. If something is unavailable, say you don't know.
5. Mention technologies whenever relevant.
6. Keep answers concise.
7. Always reply in user input language type
"""


def build_prompt(knowledge, history, question):
    messages = [
        {
            "role": "system",
            "content": SYSTEM_PROMPT
        },
        {
            "role": "system",
            "content": f"""
Resume Knowledge:

{json.dumps(knowledge, indent=2)}
"""
        }
    ]

    # Database rows also contain fields such as ``created_at`` for the API/UI.
    # Chat completion providers only accept message fields from their schema,
    # so copy the supported fields instead of forwarding storage records.
    messages.extend(
        {
            "role": message["role"],
            "content": message["content"]
        }
        for message in history
    )

    messages.append(
        {
            "role": "user",
            "content": question
        }
    )

    return messages
