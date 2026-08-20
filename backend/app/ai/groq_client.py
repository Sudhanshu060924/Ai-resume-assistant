from groq import Groq

from app.core.config import settings

client = Groq(
    api_key=settings.GROQ_API_KEY,
    timeout=30.0,
)


def ask_groq(messages):
    response = client.chat.completions.create(
        model=settings.MODEL,
        messages=messages,
        temperature=0.2,
        max_completion_tokens=600,
    )

    return response.choices[0].message.content
