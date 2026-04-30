from pydantic import BaseModel
from typing import List, Optional

# --- Detection Models ---
class DetectedIngredient(BaseModel):
    item: str
    count: int
    estimated_weight_g: float
    estimated_weight_formatted: str

class DetectionResponse(BaseModel):
    status: str
    summary: List[DetectedIngredient]
    detections: List[dict]

# --- Recommendation Models ---
class RecommendationRequest(BaseModel):
    detected_ingredients: List[DetectedIngredient]
    meal_type: Optional[str] = None       
    prep_time_minutes: Optional[int] = None 
    cuisine_type: Optional[str] = None    

# --- Chatbot Models ---
class ChatMessage(BaseModel):
    role: str # "user" or "assistant"
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    recipe_context: Optional[dict] = None
    detected_ingredients: Optional[List[DetectedIngredient]] = None

class ChatResponse(BaseModel):
    reply: str
