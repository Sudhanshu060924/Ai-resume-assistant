from collections import defaultdict

# session_id -> list of messages
_conversations = defaultdict(list)

MAX_HISTORY = 12


def get_history(session_id: str):
    return _conversations[session_id]


def add_message(session_id: str, role: str, content: str):
    history = _conversations[session_id]

    history.append(
        {
            "role": role,
            "content": content
        }
    )

    # Keep only recent messages
    if len(history) > MAX_HISTORY:
        _conversations[session_id] = history[-MAX_HISTORY:]


def clear_history(session_id: str):
    _conversations.pop(session_id, None)