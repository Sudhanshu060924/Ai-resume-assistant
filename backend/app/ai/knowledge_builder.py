import json
from pathlib import Path

KNOWLEDGE_DIR = Path(__file__).parent.parent / "knowledge"

FILES = [
    "resume.json",
    "education.json",
    "experience.json",
    "skills.json",
    "projects.json",
    "links.json",
    "faq.json",
    "personality.json",
    "achievements.json"
]


def build_knowledge_context():
    knowledge = {}

    for file in FILES:
        path = KNOWLEDGE_DIR / file

        if path.exists():
            with open(path, "r", encoding="utf-8") as f:
                knowledge[file.replace(".json", "")] = json.load(f)

    return knowledge
