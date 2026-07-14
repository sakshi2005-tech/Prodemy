from pymongo import MongoClient
import json
from bson import ObjectId
from datetime import datetime

# 1. MongoDB Connection Configuration
# Replace with your actual URI if different
MONGO_URI = "mongodb+srv://Prodemy_db:B1X4sOeiIJpHTUVp@prodemy.riumkyp.mongodb.net/?appName=Prodemy"
DATABASE_NAME = "prodemy_db"
COLLECTION_NAME = "events"

def fetch_hackathon_data():
    """
    Fetches all hackathon records from the MongoDB 'events' collection.
    """
    try:
        # Initialize Client
        client = MongoClient(MONGO_URI)
        db = client[DATABASE_NAME]
        collection = db[COLLECTION_NAME]

        print(f"--- Fetching data from {DATABASE_NAME}.{COLLECTION_NAME} ---")

        # Query all documents (sorted by date)
        # Using .find() to get all, .sort() to order them
        cursor = collection.find().sort("date", 1)

        results = []
        for doc in cursor:
            # Clean up MongoDB-specific types for printing/JSON
            doc['_id'] = str(doc['_id'])
            if isinstance(doc.get('date'), datetime):
                doc['date'] = doc['date'].strftime('%Y-%m-%d %H:%M:%S')
            
            results.append(doc)

        # Print results in a readable format
        if not results:
            print("No hackathons found in the database.")
        else:
            print(json.dumps(results, indent=4))
            print(f"\nSuccessfully fetched {len(results)} records.")

        return results

    except Exception as e:
        print(f"An error occurred: {e}")
        return None
    finally:
        # Close connection
        client.close()

if __name__ == "__main__":
    fetch_hackathon_data()
