from fastapi import APIRouter
from schemas import ChatRequest, ChatResponse
import os

router = APIRouter()

# Set up Google GenAI client
try:
    import google.genai as genai
    client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))
except Exception as e:
    print(f"Warning: Could not initialize Gemini client: {e}")
    client = None

@router.post("/chat", response_model=ChatResponse)
async def chat_with_bot(req: ChatRequest):
    # Context extraction
    user_message = req.messages[-1].content if req.messages else ""
    recipe_name = req.recipe_context.get("recipe_name", "a dish") if req.recipe_context else "something"
    
    # Construct a detailed prompt using the provided context
    system_prompt = "You are a helpful, enthusiastic AI cooking assistant."
    context_str = ""
    
    if req.recipe_context:
        context_str += f"\nThe user is currently cooking: {recipe_name}."
    
    if req.detected_ingredients:
        available = [ing.item for ing in req.detected_ingredients]
        context_str += f"\nThe user has these ingredients available: {', '.join(available)}."
        
    full_prompt = f"{system_prompt}{context_str}\n\nUser Question: {user_message}\n\nPlease provide a short, helpful response."

    reply = "I'm sorry, my AI connection isn't set up properly right now!"

    if client:
        try:
            response = client.models.generate_content(
                model='gemini-2.5-flash',
                contents=full_prompt,
            )
            reply = response.text
        except Exception as e:
            print(f"[Chatbot Error] {e}")
            reply = "I encountered an error while trying to think of a response. Please try again later!"

    return ChatResponse(reply=reply)
