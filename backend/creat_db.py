from pymongo import MongoClient, ASCENDING
from datetime import datetime
from bson import ObjectId

# 🔐 MongoDB connection
MONGO_URI = "mongodb+srv://Prodemy_db:B1X4sOeiIJpHTUVp@prodemy.riumkyp.mongodb.net/?appName=Prodemy"
client = MongoClient(MONGO_URI)

# 🗄️ Database
db = client["prodemy_db"]

print("✅ Connected to MongoDB")

# ----------------------------
# USERS (basic, needed for refs)
# ----------------------------
users = db["users"]
user_id = users.insert_one({
    "username": "demo_user",
    "email": "demo@prodemy.com",
    "password": "hashed_password",
    "role": "user",
    "created_at": datetime.utcnow()
}).inserted_id


# ----------------------------
# PROFILES
# ----------------------------
profiles = db["profiles"]
profiles.insert_one({
    "user_id": user_id,
    "full_name": "Demo User",
    "college": "ABC Institute",
    "bio": "Learning full stack development",
    "avatar": ""
})


# ----------------------------
# ROADMAPS
# ----------------------------
roadmaps = db["roadmaps"]
roadmap_id = roadmaps.insert_one({
    "title": "Web Development",
    "category": "Frontend",
    "duration_weeks": 12
}).inserted_id


# ----------------------------
# USER_ROADMAPS (Progress)
# ----------------------------
user_roadmaps = db["user_roadmaps"]
user_roadmaps.insert_one({
    "user_id": user_id,
    "roadmap_id": roadmap_id,
    "progress": 65,
    "status": "in-progress"
})


# ----------------------------
# TASKS
# ----------------------------
tasks = db["tasks"]
tasks.insert_one({
    "user_id": user_id,
    "task_name": "Complete HTML module",
    "is_done": False,
    "created_at": datetime.utcnow()
})


# ----------------------------
# HABITS
# ----------------------------
habits = db["habits"]
habits.insert_one({
    "user_id": user_id,
    "habit_name": "Daily Coding",
    "streak": 5,
    "last_done": datetime.utcnow()
})


# ----------------------------
# POSTS (Community)
# ----------------------------
posts = db["posts"]
post_id = posts.insert_one({
    "user_id": user_id,
    "content": "Just finished my roadmap milestone 🚀",
    "likes": 0,
    "created_at": datetime.utcnow()
}).inserted_id


# ----------------------------
# COMMENTS
# ----------------------------
comments = db["comments"]
comments.insert_one({
    "post_id": post_id,
    "user_id": user_id,
    "content": "Great job!",
    "created_at": datetime.utcnow()
})


# ----------------------------
# EVENTS (Hackathons)
# ----------------------------
events = db["events"]
events.insert_one({
    "title": "HackMIT 2026",
    "type": "hackathon",
    "date": datetime(2026, 3, 15),
    "location": "MIT, Boston",
    "participants": 1000
})


# ----------------------------
# INDEXES (IMPORTANT)
# ----------------------------
profiles.create_index([("user_id", ASCENDING)])
user_roadmaps.create_index([("user_id", ASCENDING), ("roadmap_id", ASCENDING)])
tasks.create_index([("user_id", ASCENDING)])
habits.create_index([("user_id", ASCENDING)])
posts.create_index([("user_id", ASCENDING)])
comments.create_index([("post_id", ASCENDING)])
events.create_index([("type", ASCENDING)])

print("🎉 Database, collections, indexes created successfully!")
