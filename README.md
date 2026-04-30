# AI-Powered Smart Cooking Platform 🍳

An intelligent, full-stack application that transforms your available kitchen ingredients into personalized, actionable recipes. Built with a modern tech stack featuring real-time AI computer vision, context-aware chatbot assistance, and collaborative cooking features.

## 🚀 Features

- **Computer Vision Ingredient Detection:** Snap a picture of your pantry or fridge! The backend utilizes a custom YOLOv8 model to automatically identify your ingredients and estimate their quantities.
- **Smart Recipe Recommendation:** A smart algorithm analyzes the ingredients you have to suggest the most optimal recipes, prioritizing those that require the least amount of extra shopping.
- **Context-Aware AI Chef:** An integrated chatbot (powered by Google Gemini API) that actively knows what you're cooking. Ask it for substitutions, measurement conversions, or step-by-step guidance without having to repeat the recipe context.
- **Real-Time Collaboration:** Cooking with a partner? Use the synchronized WebSocket-based chat to share steps, assign prep tasks, and communicate in real-time right from your kitchen dashboard.
- **Modern UI/UX:** A stunning, responsive interface built with React, featuring glassmorphism design, smooth micro-animations, and a highly accessible layout.

## 🛠️ Tech Stack

### Frontend
- **Framework:** React + Vite
- **Styling:** Custom CSS (Glassmorphism, Modern Layouts)
- **Icons:** Lucide-React
- **HTTP Client:** Axios

### Backend
- **Framework:** FastAPI (Python)
- **Machine Learning:** Ultralytics (YOLOv8), PyTorch, OpenCV
- **Real-time:** WebSockets
- **AI Integration:** Google GenAI SDK (Gemini)

## 📁 Project Structure

```text
├── backend/                  # FastAPI Python backend
│   ├── main.py               # Application entry point & router mounting
│   ├── models_weights/       # Directory containing YOLO model weights (.pt)
│   ├── routers/              # API Endpoints
│   │   ├── chatbot.py        # Gemini AI Assistant logic
│   │   ├── collaboration.py  # WebSocket realtime communication
│   │   ├── detection.py      # YOLOv8 Image processing
│   │   └── recommendation.py # Recipe scoring and matching
│   └── schemas.py            # Pydantic data models
└── frontend/                 # React frontend
    ├── src/
    │   ├── App.jsx           # Routing configuration
    │   ├── index.css         # Core CSS and design system variables
    │   ├── components/       # Reusable UI elements (Navbar, Chatbox)
    │   └── pages/            # Main views (LandingPage, Dashboard, CookingSession)
```

## ⚙️ Setup and Installation

### Prerequisites
- Node.js (v18+)
- Python (3.10+)

### 1. Start the Backend
```bash
cd backend
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
# source venv/bin/activate

pip install -r requirements.txt

# Run the FastAPI server
uvicorn main:app --reload
```
*The backend will run on http://localhost:8000.*

### 2. Start the Frontend
```bash
cd frontend
npm install

# Run the Vite dev server
npm run dev
```
*The frontend will run on http://localhost:5173.*

## 🔑 Environment Variables
To fully utilize the context-aware chatbot, you will need a Google Gemini API key. Add it to your backend environment:

`GEMINI_API_KEY=your_api_key_here`

*(Note: Ensure you do not commit your API keys to version control!)*
