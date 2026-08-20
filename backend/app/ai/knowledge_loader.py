import json
from pathlib import Path

BASE_PATH = Path(__file__).parent.parent / "knowledge"


def load_json(filename: str):
    path = BASE_PATH / filename

    with open(path, "r", encoding="utf-8") as file:
        return json.load(file)


class KnowledgeLoader:

    def __init__(self):
        self.resume = load_json("resume.json")
        self.projects = load_json("projects.json")
        self.skills = load_json("skills.json")
        self.education = load_json("education.json")
        self.experience = load_json("experience.json")
        self.links = load_json("links.json")
        self.faq = load_json("faq.json")
        self.achievements = load_json("achievements.json")


knowledge = KnowledgeLoader()
