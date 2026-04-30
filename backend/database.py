import os
from motor.motor_asyncio import AsyncIOMotorClient

# Get configuration from environment variables
MONGODB_URI = os.environ.get("MONGODB_URI", "mongodb://localhost:27017")
MONGODB_DB_NAME = os.environ.get("MONGODB_DB_NAME", "smart_cooking_db")

# Global variables for the MongoDB client and database
client = None
db = None

async def connect_to_mongo():
    global client, db
    try:
        print(f"Connecting to MongoDB at {MONGODB_URI}...")
        client = AsyncIOMotorClient(MONGODB_URI)
        db = client[MONGODB_DB_NAME]
        
        # Ping the database to verify the connection
        await client.admin.command('ping')
        print("Successfully connected to MongoDB!")
    except Exception as e:
        print(f"Error connecting to MongoDB: {e}")

async def close_mongo_connection():
    global client
    if client:
        client.close()
        print("Closed MongoDB connection.")

async def init_db():
    """
    Seed the database with the initial mock recipes if the 'recipes' collection is empty.
    """
    if db is None:
        print("Database not connected, skipping initialization.")
        return

    collection = db.recipes
    count = await collection.count_documents({})
    
    if count == 0:
        print("Database is empty. Seeding initial recipes...")
        # Initial seed data from the old mock database
        seed_data = [
            {
                "id": "101",
                "name": "Aloo Gobi (Potato & Cauliflower)",
                "ingredients": ["potato", "cauliflower", "onion", "tomato"],
                "meal_type": "full meal",
                "cuisine_type": "indian",
                "prep_time": 40
            },
            {
                "id": "102",
                "name": "Chinese Stir-fry Cabbage",
                "ingredients": ["cabbage", "carrot", "capsicum", "onion"],
                "meal_type": "full meal",
                "cuisine_type": "chinese",
                "prep_time": 20
            },
            {
                "id": "103",
                "name": "Crispy Bhindi (Lady Finger Fry)",
                "ingredients": ["lady finger", "onion", "lemon"],
                "meal_type": "snack",
                "cuisine_type": "indian",
                "prep_time": 15
            },
            {
                "id": "104",
                "name": "South Indian Lemon Rice",
                "ingredients": ["lemon", "onion", "carrot"], 
                "meal_type": "full meal",
                "cuisine_type": "south indian",
                "prep_time": 25
            },
            {
                "id": "105",
                "name": "Quick Tomato Salad",
                "ingredients": ["tomato", "onion", "lemon"],
                "meal_type": "snack",
                "cuisine_type": "indian",
                "prep_time": 5
            }
        ]
        
        await collection.insert_many(seed_data)
        print("Successfully seeded the database with mock recipes.")
    else:
        print(f"Database already contains {count} recipes. Skipping seed.")
