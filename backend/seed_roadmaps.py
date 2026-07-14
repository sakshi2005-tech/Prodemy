from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/prodemy")
client = MongoClient(MONGO_URI)
db = client.get_database()
roadmaps_col = db["roadmaps"]

roadmaps_col.delete_many({}) # clear existing for clean seed

roadmaps_col.insert_many([
    {
        "title": "Frontend Mastery",
        "description": "Master HTML, CSS, and modern JavaScript with hands-on projects.",
        "duration": "12 Weeks",
        "badge_class": "web",
        "tag": "Web Development",
        "topics": [
            {"name": "Semantic HTML & CSS Grid", "done": True},
            {"name": "JavaScript ES6+", "done": True},
            {"name": "React Components", "done": False},
            {"name": "State Management", "done": False}
        ],
        "progress": 65,
        "status": "my" # my learning
    },
    {
        "title": "DSA Fundamentals",
        "description": "Learn core concepts to strengthen problem-solving skills.",
        "duration": "8 Weeks",
        "badge_class": "dsa",
        "tag": "Data Structures",
        "topics": [
            {"name": "Arrays & Linked Lists", "done": True},
            {"name": "Stacks & Queues", "done": True},
            {"name": "Trees & Graphs", "done": False},
            {"name": "Dynamic Programming", "done": False}
        ],
        "progress": 40,
        "status": "my"
    },
    {
        "title": "Scaling Applications",
        "description": "Design scalable, reliable systems from scratch.",
        "duration": "6 Weeks",
        "badge_class": "system",
        "tag": "System Design",
        "topics": [
            {"name": "Load Balancing", "done": True},
            {"name": "Microservices", "done": False},
            {"name": "Caching Strategies", "done": False},
            {"name": "Database Sharding", "done": False}
        ],
        "progress": 25,
        "status": "all"
    }
])

print("✅ Successfully seeded 3 roadmaps into MongoDB")
