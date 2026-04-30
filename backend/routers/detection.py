from fastapi import APIRouter, UploadFile, File
from ultralytics import YOLO
import cv2
import numpy as np
from collections import defaultdict
import os
import torch
import ultralytics.nn.tasks

router = APIRouter()

# Get absolute path to the model relative to this file
# We will lazy-load the model to ensure errors are caught during the API request
model = None

AVERAGE_WEIGHTS = {
    "Bitter melon": 100,
    "Brinjal": 150,
    "Cabbage": 800,
    "Calabash": 500,
    "Capsicum": 120,
    "Cauliflower": 600,
    "Garlic": 10,
    "Ginger": 20,
    "Green Chili": 5,
    "Lady finger": 15,
    "Onion": 110,
    "Potato": 150,
    "Sponge Gourd": 200,
    "Tomato": 100,
    "apple": 150,
    "banana": 120,
    "cucumber": 200,
    "dragon fruit": 300,
    "guava": 100,
    "orange": 150,
    "oren": 150,
    "pear": 150,
    "pineapple": 1000,
    "sugar apple": 200
}

@router.post("/detect")
async def detect_items(file: UploadFile = File(...)):
    global model
    print(f"\n--- NEW REQUEST: /api/vision/detect ---", flush=True)
    print(f"[1] Received file: {file.filename}, Content-Type: {file.content_type}", flush=True)
    
    if model is None:
        print("[1.5] Lazy loading YOLO model...", flush=True)
        try:
            # Calculate the path dynamically
            model_path = os.path.join(os.path.dirname(__file__), "..", "models_weights", "produce_model.pt")
            model_path = os.path.abspath(model_path)
            print(f"      Model Path: {model_path}", flush=True)
            model = YOLO(model_path)
            print("[1.5] YOLO model loaded successfully!", flush=True)
        except Exception as e:
            print(f"[ERROR] Failed to lazy-load model: {e}", flush=True)
            return {"status": "error", "message": f"Model failed to load: {e}"}
    
    # Check removed

    try:
        print("[2] Reading image bytes...", flush=True)
        image_bytes = await file.read()
        print(f"[3] Image read successfully. Size: {len(image_bytes)} bytes", flush=True)
        
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is None:
            print("[ERROR] OpenCV could not decode the image bytes.", flush=True)
            return {"status": "error", "message": "Invalid image file format"}
        print(f"[4] Image decoded by OpenCV. Shape: {img.shape}", flush=True)

        print("[5] Running YOLO inference...", flush=True)
        results = model(img, agnostic_nms=True)
        print("[6] YOLO inference completed successfully.", flush=True)
        
    except Exception as e:
        print(f"[ERROR] Exception during processing: {str(e)}", flush=True)
        return {"status": "error", "message": f"Processing failed: {str(e)}"}

    detections = []
    ingredient_counts = defaultdict(int)

    for result in results:
        # Debugging: print all detected classes and their confidences before filtering
        print(f"Raw detections found: {len(result.boxes)}")
        for box in result.boxes:
            raw_conf = float(box.conf[0])
            raw_cls = model.names[int(box.cls[0])]
            print(f"Detected: {raw_cls} with confidence {raw_conf}")
            
            confidence = float(box.conf[0])
            # Lowered confidence threshold from 0.50 to 0.20 for better recall
            if confidence > 0.20:
                item_name = model.names[int(box.cls[0])]
                
                detections.append({
                    "item": item_name,
                    "confidence": round(confidence, 2),
                    "box": box.xyxy[0].tolist() 
                })
                
                ingredient_counts[item_name] += 1

    print(f"[7] Processing {len(detections)} valid detections...", flush=True)
    estimated_quantities = []
    for item, count in ingredient_counts.items():
        avg_weight = AVERAGE_WEIGHTS.get(item, 100) 
        total_weight_g = count * avg_weight
        
        if total_weight_g >= 1000:
            formatted_weight = f"{total_weight_g / 1000:.2f} kg"
        else:
            formatted_weight = f"{total_weight_g} g"

        estimated_quantities.append({
            "item": item,
            "count": count,
            "estimated_weight_g": total_weight_g,
            "estimated_weight_formatted": formatted_weight
        })

    print(f"[8] Finished processing. Final Summary: {estimated_quantities}", flush=True)
    print("--- REQUEST COMPLETE ---\n", flush=True)
    
    return {
        "status": "success", 
        "summary": estimated_quantities,
        "detections": detections
    }
