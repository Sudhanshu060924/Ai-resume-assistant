from app.ai.groq_client import ask_groq
from app.ai.knowledge_builder import build_knowledge_context
from app.ai.prompt_builder import build_prompt

knowledge = build_knowledge_context()


class ChatService:

    @staticmethod
    def chat(question: str, history: list[dict]):
        messages = build_prompt(
            knowledge,
            history,
            question
        )

        return ask_groq(messages)
