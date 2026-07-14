from pymongo import MongoClient
import datetime
from bson import ObjectId

# Connection URI
uri = "mongodb+srv://Prodemy_db:B1X4sOeiIJpHTUVp@prodemy.riumkyp.mongodb.net/?appName=Prodemy"
client = MongoClient(uri)
db = client["prodemy_db"]

def init_db():
    print("Starting database initialization...")

    # Clear existing data to avoid duplicates (Optional, but good for testing)
    # db.profiles.delete_many({})
    # db.roadmaps.delete_many({})
    # db.user_roadmaps.delete_many({})
    # db.tasks.delete_many({})
    # db.habits.delete_many({})
    # db.posts.delete_many({})
    # db.comments.delete_many({})
    # db.events.delete_many({})

    # 1. Profiles
    profiles_data = [
        {
            "user_id": ObjectId(), # Placeholder
            "full_name": "Kinjal Shah",
            "college": "Example University",
            "bio": "Passionate learner and developer.",
            "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=Kinjal"
        }
    ]
    db.profiles.insert_many(profiles_data)
    print("Profiles initialized.")

    # 2. Roadmaps
    roadmaps_data = [
        {
            "title": "Full Stack Development",
            "category": "Web Development",
            "duration_weeks": 12
        },
        {
            "title": "Machine Learning",
            "category": "Data Science",
            "duration_weeks": 16
        }
    ]
    db.roadmaps.insert_many(roadmaps_data)
    print("Roadmaps initialized.")

    # 3. User Roadmaps (Progress)
    user_roadmaps_data = [
        {
            "user_id": ObjectId(), # Placeholder
            "roadmap_id": ObjectId(), # Placeholder
            "progress": 25,
            "status": "in-progress"
        }
    ]
    db.user_roadmaps.insert_many(user_roadmaps_data)
    print("User Roadmaps initialized.")

    # 4. Tasks (Productivity)
    tasks_data = [
        {
            "user_id": ObjectId(),
            "task_name": "Complete HTML Module",
            "is_done": False,
            "created_at": datetime.datetime.now()
        }
    ]
    db.tasks.insert_many(tasks_data)
    print("Tasks initialized.")

    # 5. Habits
    habits_data = [
        {
            "user_id": ObjectId(),
            "habit_name": "Daily Coding",
            "streak": 5,
            "last_done": datetime.datetime.now()
        }
    ]
    db.habits.insert_many(habits_data)
    print("Habits initialized.")

    # 6. Posts (Community)
    posts_data = [
        {
            "user_id": ObjectId(),
            "content": "Just finished my first React project!",
            "likes": 10,
            "created_at": datetime.datetime.now()
        }
    ]
    db.posts.insert_many(posts_data)
    print("Posts initialized.")

    # 7. Comments
    comments_data = [
        {
            "post_id": ObjectId(),
            "user_id": ObjectId(),
            "content": "Great job! Keep it up.",
            "created_at": datetime.datetime.now()
        }
    ]
    db.comments.insert_many(comments_data)
    print("Comments initialized.")

    # 8. Events (Hackathon)
    events_data = [
        {
            "title": "Global Hack 2024",
            "type": "Hackathon",
            "date": datetime.datetime(2024, 10, 15),
            "location": "Online",
            "participants": 500
        }
    ]
    db.events.insert_many(events_data)
    print("Events initialized.")

    print("\nDatabase initialization complete!")

if __name__ == "__main__":
    init_db()
