from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import detection, recommendation, chatbot, collaboration
from dotenv import load_dotenv
import database
from contextlib import asynccontextmanager

# Load environment variables from .env file (if present)
load_dotenv()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Connect to MongoDB and seed data if needed
    await database.connect_to_mongo()
    await database.init_db()
    yield
    # Disconnect when shutting down
    await database.close_mongo_connection()

app = FastAPI(title="AI-Powered Smart Cooking Platform", version="1.0.0", lifespan=lifespan)

# Allow CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(detection.router, prefix="/api/vision", tags=["Computer Vision"])
app.include_router(recommendation.router, prefix="/api/recipes", tags=["Recommendation Engine"])
app.include_router(chatbot.router, prefix="/api/ai", tags=["Context-Aware Chatbot"])
app.include_router(collaboration.router, prefix="/api/collab", tags=["Collaborative Cooking"])

@app.get("/")
async def root():
    return {"message": "Welcome to the AI-Powered Smart Cooking Platform API"}
