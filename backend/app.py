from flask import Flask, request, jsonify, session, render_template, send_from_directory
from flask_cors import CORS
from flask_bcrypt import Bcrypt
from pymongo import MongoClient
from dotenv import load_dotenv
from bson import ObjectId
import datetime
import os

load_dotenv()

app = Flask(__name__, template_folder='../templates', static_folder='../static')
app.secret_key = os.getenv("SECRET_KEY", "prodemy_secret_key_2026")

CORS(app, supports_credentials=True)
bcrypt = Bcrypt(app)

MONGO_URI = os.getenv("MONGO_URI")
client = MongoClient(MONGO_URI)
db = client.get_database()

users_collection = db["users"]
profiles_collection = db["profiles"]
roadmaps_collection = db["roadmaps"]
user_roadmaps_collection = db["user_roadmaps"]
tasks_collection = db["tasks"]
habits_collection = db["habits"]
posts_collection = db["posts"]
comments_collection = db["comments"]
events_collection = db["events"]          # hackathons
contact_collection = db["contact_requests"]
connections_collection = db["connections"]

print("✅ MongoDB connected successfully")

def mongo_to_json(data):
    if isinstance(data, list):
        return [mongo_to_json(item) for item in data]
    if isinstance(data, dict):
        for key in ["_id", "user_id", "roadmap_id", "post_id"]:
            if key in data and isinstance(data[key], ObjectId):
                data[key] = str(data[key])
    return data

@app.route("/")
def home():
    return "Backend is running 🚀"

@app.route('/signup', methods=['POST'])
def signup():
    data = request.get_json()
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    if not name or not email or not password:
        return jsonify({"message": "All fields are required"}), 400

    if users_collection.find_one({"email": email}):
        return jsonify({"message": "Email already registered"}), 409

    hashed_password = bcrypt.generate_password_hash(password).decode("utf-8")

    user_id = users_collection.insert_one({
        "username": name,
        "email": email,
        "password": hashed_password,
        "points": 0,
        "created_at": datetime.datetime.utcnow()
    }).inserted_id

    profiles_collection.insert_one({
        "user_id": user_id,
        "full_name": name,
        "college": "",
        "bio": "",
        "avatar": ""
    })

    return jsonify({"message": "Signup successful"}), 201


@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get("email")
    password = data.get("password")

    user = users_collection.find_one({"email": email})

    if user and bcrypt.check_password_hash(user["password"], password):
        session["user_id"] = str(user["_id"])
        session["username"] = user["username"]
        return jsonify({
            "message": "Login successful",
            "user_id": str(user["_id"]),
            "username": user["username"]
        }), 200

    return jsonify({"message": "Invalid credentials"}), 401


@app.route('/logout')
def logout():
    session.clear()
    return jsonify({"message": "Logged out"}), 200

@app.route('/dashboard/<user_id>')
def get_dashboard(user_id):
    try:
        uid = ObjectId(user_id)
        user = users_collection.find_one({"_id": uid})
        
        if not user:
            return jsonify({"message": "User not found"}), 404

        tasks = list(tasks_collection.find({"user_id": uid}))
        habits = list(habits_collection.find({"user_id": uid}))
        
        # Calculate dynamic stats
        completed_tasks = sum(1 for t in tasks if t.get("status") == "completed")
        total_xp = user.get("points", 0) + (completed_tasks * 20) # Add points for tasks dynamically
        badges = total_xp // 500  # 1 badge per 500 XP
        streak = len(habits) * 2  # simple mock streak for now
        
        dashboard = {
            "stats": {
                "xp": total_xp,
                "tasks": completed_tasks,
                "badges": badges,
                "streak": streak
            },
            "tasks": mongo_to_json(tasks),
            "habits": mongo_to_json(habits),
            "roadmaps": mongo_to_json(list(user_roadmaps_collection.find({"user_id": uid})))
        }
        return jsonify(dashboard)
    except Exception as e:
        return jsonify({"message": str(e)}), 400

# ─────────────────────────────────────────────────────────────
# LEADERBOARD
# ─────────────────────────────────────────────────────────────
@app.route('/leaderboard')
def leaderboard():
    users = list(users_collection.find().sort("points", -1).limit(10))
    return jsonify(mongo_to_json(users))

# ─────────────────────────────────────────────────────────────
# COMMUNITY
# ─────────────────────────────────────────────────────────────
@app.route('/community/posts', methods=['GET'])
def get_posts():
    # Get optional requesting user for liked state
    requesting_user_id = request.args.get("user_id", "")

    # Fetch posts sorted by newest first
    posts = list(posts_collection.find().sort("created_at", -1))

    for post in posts:
        # Enrich with author info
        user = users_collection.find_one({"_id": post["user_id"]})
        if user:
            post["userName"] = user.get("username", "Unknown User")
            post["userInitials"] = "".join([n[0] for n in post["userName"].split()[:2]]).upper()
        else:
            post["userName"] = "Unknown User"
            post["userInitials"] = "UU"

        # Ensure liked_by array exists (backwards compat)
        if "liked_by" not in post:
            post["liked_by"] = []

        # Ensure comments array exists
        if "comments" not in post:
            post["comments"] = []

        # Compute counts and user_liked flag
        post["like_count"]    = len(post["liked_by"])
        post["comment_count"] = len(post["comments"])
        post["user_liked"]    = requesting_user_id in [str(uid) for uid in post["liked_by"]]

        # Format comments with author name
        for c in post["comments"]:
            try:
                cuser = users_collection.find_one({"_id": ObjectId(c["user_id"])})
                c["userName"] = cuser.get("username", "Unknown User") if cuser else "Unknown User"
            except Exception:
                c["userName"] = "Unknown User"

    return jsonify(mongo_to_json(posts))


@app.route('/community/posts', methods=['POST'])
def create_post():
    data = request.get_json()
    
    if not data or not data.get("user_id") or not data.get("content"):
        return jsonify({"message": "user_id and content required"}), 400

    posts_collection.insert_one({
        "user_id": ObjectId(data["user_id"]),
        "content": data["content"],
        "likes": 0,
        "comments": [],
        "created_at": datetime.datetime.utcnow()
    })
    return jsonify({"message": "Post created"}), 201

@app.route('/community/posts/<post_id>/comment', methods=['POST'])
def add_comment(post_id):
    data = request.get_json()
    
    if not data or not data.get("user_id") or not data.get("content"):
        return jsonify({"message": "user_id and content required"}), 400

    comment = {
        "user_id": data["user_id"],
        "content": data["content"],
        "created_at": datetime.datetime.utcnow()
    }
    
    posts_collection.update_one(
        {"_id": ObjectId(post_id)},
        {"$push": {"comments": comment}}
    )
    
    return jsonify({"message": "Comment added"}), 201

@app.route('/community/posts/<post_id>/like', methods=['POST'])
def toggle_like(post_id):
    data = request.get_json()
    user_id = data.get("user_id") if data else None

    if not user_id:
        return jsonify({"message": "user_id required"}), 400

    try:
        post = posts_collection.find_one({"_id": ObjectId(post_id)})
        if not post:
            return jsonify({"message": "Post not found"}), 404

        liked_by = post.get("liked_by", [])
        already_liked = user_id in [str(uid) for uid in liked_by]

        if already_liked:
            # Unlike: remove user from liked_by
            posts_collection.update_one(
                {"_id": ObjectId(post_id)},
                {"$pull": {"liked_by": user_id}}
            )
            liked = False
        else:
            # Like: add user to liked_by
            posts_collection.update_one(
                {"_id": ObjectId(post_id)},
                {"$addToSet": {"liked_by": user_id}}
            )
            liked = True

        # Return fresh count
        updated_post = posts_collection.find_one({"_id": ObjectId(post_id)})
        like_count = len(updated_post.get("liked_by", []))

        return jsonify({"liked": liked, "like_count": like_count}), 200

    except Exception as e:
        return jsonify({"message": str(e)}), 400

# ─────────────────────────────────────────────────────────────
# ROADMAPS
# ─────────────────────────────────────────────────────────────
@app.route('/roadmaps')
def roadmaps():
    data = list(roadmaps_collection.find())
    return jsonify(mongo_to_json(data))

# ─────────────────────────────────────────────────────────────
# HACKATHONS (GET + POST)
# ─────────────────────────────────────────────────────────────
@app.route('/hackathons', methods=['GET'])
def get_hackathons():
    hackathons = list(events_collection.find().sort("created_at", -1))
    return jsonify(mongo_to_json(hackathons))

@app.route('/hackathons', methods=['POST'])
def add_hackathon():
    data = request.get_json()

    events_collection.insert_one({
        "name": data.get("name"),
        "tagline": data.get("tagline"),
        "participants": data.get("participants", "0"),
        "deadline": data.get("deadline", "Ongoing"),
        "location": data.get("location", "Online"),
        "prize": data.get("prize", ""),
        "type": data.get("type", "hackathon"),
        "categories": data.get("categories", ""),
        "register_url": data.get("register_url", ""),
        "description": data.get("description", ""),
        "host": data.get("host", "Devpost"),
        "source": data.get("source", "AI Fetcher Sync"),
        "created_at": datetime.datetime.utcnow()
    })

    return jsonify({"message": "Hackathon added"}), 201

# ─────────────────────────────────────────────────────────────
# PRODUCTIVITY (TASKS)
# ─────────────────────────────────────────────────────────────
@app.route('/tasks/<user_id>', methods=['GET'])
def get_tasks(user_id):
    tasks = list(tasks_collection.find({"user_id": ObjectId(user_id)}).sort("created_at", -1))
    return jsonify(mongo_to_json(tasks))

@app.route('/tasks', methods=['POST'])
def add_task():
    data = request.get_json()
    if not data or not data.get("user_id") or not data.get("title"):
        return jsonify({"message": "Invalid task data"}), 400
        
    task_id = tasks_collection.insert_one({
        "user_id": ObjectId(data["user_id"]),
        "title": data["title"],
        "status": "pending",
        "created_at": datetime.datetime.utcnow()
    }).inserted_id
    
    return jsonify({"message": "Task added", "id": str(task_id)}), 201

@app.route('/tasks/<task_id>', methods=['PUT', 'DELETE'])
def manage_task(task_id):
    if request.method == 'DELETE':
        tasks_collection.delete_one({"_id": ObjectId(task_id)})
        return jsonify({"message": "Task deleted"})
        
    data = request.get_json()
    new_status = data.get("status")
    
    if new_status:
        tasks_collection.update_one(
            {"_id": ObjectId(task_id)},
            {"$set": {"status": new_status}}
        )
    return jsonify({"message": "Task updated"})

# ─────────────────────────────────────────────────────────────
# PROFILE & CONNECTIONS
# ─────────────────────────────────────────────────────────────
@app.route('/profile/<user_id>', methods=['GET'])
def get_profile(user_id):
    try:
        user = users_collection.find_one({"_id": ObjectId(user_id)})
        if not user:
            return jsonify({"message": "User not found"}), 404
            
        profile = profiles_collection.find_one({"user_id": ObjectId(user_id)}) or {}
        
        connection_status = "none"
        if viewer_id and viewer_id != user_id:
            try:
                # Check for any connection between viewer and this profile
                conn = connections_collection.find_one({
                    "$or": [
                        {"requester_id": ObjectId(viewer_id), "recipient_id": ObjectId(user_id)},
                        {"requester_id": ObjectId(user_id), "recipient_id": ObjectId(viewer_id)}
                    ]
                })
                if conn:
                    if conn["status"] == "accepted":
                        connection_status = "accepted"
                    elif conn["requester_id"] == ObjectId(viewer_id):
                        connection_status = "pending_sent"
                    else:
                        connection_status = "pending_received"
            except Exception:
                pass
        
        # Merge basic user data with extended profile data
        return jsonify({
            "username": user.get("username", ""),
            "email": user.get("email", ""),
            "points": user.get("points", 0),
            "location": profile.get("location", ""),
            "bio": profile.get("bio", ""),
            "handle": profile.get("handle", "")
        })
    except Exception as e:
        return jsonify({"message": str(e)}), 400

@app.route('/profile/<user_id>', methods=['PUT'])
def update_profile(user_id):
    data = request.get_json()
    if not data:
        return jsonify({"message": "No data provided"}), 400
        
    try:
        # Update Users Collection (Username & Email are restricted here, assuming username change only)
        if "username" in data:
            users_collection.update_one(
                {"_id": ObjectId(user_id)},
                {"$set": {"username": data["username"]}}
            )
            
        # Update Profiles Collection for extended data
        profile_data = {}
        if "location" in data: profile_data["location"] = data["location"]
        if "bio" in data: profile_data["bio"] = data["bio"]
        if "handle" in data: profile_data["handle"] = data["handle"]
        
        if profile_data:
            profiles_collection.update_one(
                {"user_id": ObjectId(user_id)},
                {"$set": profile_data},
                upsert=True
            )
            
        return jsonify({"message": "Profile updated successfully"}), 200
    except Exception as e:
        return jsonify({"message": "Failed to update profile", "error": str(e)}), 400

# ─────────────────────────────────────────────────────────────
# CONTACT
# ─────────────────────────────────────────────────────────────
@app.route('/contact', methods=['POST'])
def contact():
    data = request.get_json()

    contact_collection.insert_one({
        "name": data.get("name"),
        "email": data.get("email"),
        "message": data.get("message"),
        "created_at": datetime.datetime.utcnow()
    })

    return jsonify({"message": "Message sent"}), 201

@app.route('/Logo/<path:filename>')
def serve_logo(filename):
    return send_from_directory(os.path.join(BASE_DIR, 'Logo'), filename)

@app.route("/home")
def home_page():
    return render_template("home.html")

# ─────────────────────────────────────────────────────────────
# RUN
# ─────────────────────────────────────────────────────────────
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5001))
    app.run(host="0.0.0.0", port=port, debug=True)

