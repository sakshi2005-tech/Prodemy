import requests
import string
import random

def generate_random_string(length=8):
    return ''.join(random.choices(string.ascii_lowercase + string.digits, k=length))

base_url = "http://localhost:5001"
session = requests.Session()

print("--- Testing Prodemy App Authentication & Profile Flow ---")

# 1. Create a new user
username = f"testuser_{generate_random_string()}"
email = f"{username}@example.com"
password = "TestPassword123"

print(f"\\n1. Registering user: {username} ({email})")
signup_response = session.post(f"{base_url}/signup", json={
    "name": username,
    "email": email,
    "password": password
})
print("Signup Status:", signup_response.status_code)
print("Signup Response:", signup_response.json())

# 2. Login
print(f"\\n2. Logging in with: {email}")
login_response = session.post(f"{base_url}/login", json={
    "email": email,
    "password": password
})
print("Login Status:", login_response.status_code)
login_data = login_response.json()
print("Login Response:", login_data)

if login_response.status_code == 200:
    user_id = login_data.get('user_id')
    print(f"\\n✅ Successfully logged in! Received User ID: {user_id}")
    
    # 3. Check Dashboard APIs
    print(f"\\n3. Fetching dashboard data for {username}")
    dashboard_response = session.get(f"{base_url}/dashboard/{user_id}")
    print("Dashboard Data:", dashboard_response.json())
    
    # Check what profile.html uses. Currently, profile.html only has static HTML and JS logs to console.
    print("\\n4. Profile Editing Note:")
    print("The backend DOES NOT currently have an API to update profile data.")
    print("If you check profile.js, it only logs the edited data to the console:")
    print("`console.log('Saved Data:', { name, email, college, bio });`")
    print("Therefore, changing profile data does not save to the database yet.")

else:
    print("❌ Failed to login!")
