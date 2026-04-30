from fastapi import APIRouter
from schemas import RecommendationRequest

import database

router = APIRouter()

@router.post("/recommend_recipes")
async def get_recommendations(req: RecommendationRequest):
    available_items = {ing.item.lower() for ing in req.detected_ingredients}
    
    # Base query for MongoDB
    query = {}
    if req.meal_type:
        # Case insensitive match for meal_type
        query["meal_type"] = {"$regex": f"^{req.meal_type}$", "$options": "i"}
    if req.cuisine_type:
        query["cuisine_type"] = {"$regex": f"^{req.cuisine_type}$", "$options": "i"}
    if req.prep_time_minutes:
        query["prep_time"] = {"$lte": req.prep_time_minutes}
        
    # Fetch filtered recipes from MongoDB
    filtered_recipes = []
    if database.db is not None:
        cursor = database.db.recipes.find(query)
        async for document in cursor:
            # MongoDB returns '_id' instead of 'id', so map it
            document["id"] = document.pop("id", str(document["_id"]))
            document.pop("_id", None)
            filtered_recipes.append(document)
    else:
        print("Warning: MongoDB not connected, returning empty list.")

    scored_results = []
    for recipe in filtered_recipes:
        required_ingredients = set(recipe.get("ingredients", []))
        
        matched_ingredients = required_ingredients.intersection(available_items)
        missing_ingredients = required_ingredients - available_items
        
        match_score = len(matched_ingredients) / len(required_ingredients) if required_ingredients else 0
        
        scored_results.append({
            "recipe_id": recipe["id"],
            "recipe_name": recipe["name"],
            "prep_time": recipe["prep_time"],
            "match_score": round(match_score, 2),
            "matched_ingredients": list(matched_ingredients),
            "missing_count": len(missing_ingredients),
            "missing_ingredients": list(missing_ingredients)
        })

    scored_results.sort(key=lambda x: (
        -x["match_score"],      
        x["missing_count"],     
        x["prep_time"]          
    ))

    fallback_triggered = False
    if not scored_results or scored_results[0]["match_score"] < 0.30:
        fallback_triggered = True

    return {
        "status": "success",
        "filters_applied": {
            "meal_type": req.meal_type,
            "cuisine_type": req.cuisine_type,
            "prep_time_minutes": req.prep_time_minutes
        },
        "fallback_api_triggered": fallback_triggered,
        "total_results": len(scored_results),
        "recommendations": scored_results
    }
