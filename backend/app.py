
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import os

app = FastAPI(title="Finora ML API")

# Allow the React frontend to communicate with Python

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://humble-parakeet-q769w5x549q5hxw5j-5173.app.github.dev"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


MODEL_PATH = os.path.join(
    os.path.dirname(__file__),
    "expense_model.joblib"
)

model = joblib.load(MODEL_PATH)


class ExpenseRequest(BaseModel):
    description: str


@app.get("/")
def home():
    return {
        "message": "Welcome to Finora ML API",
        "status": "running"
    }


@app.post("/predict")
def predict_expense(expense: ExpenseRequest):
    description = expense.description.strip()

    if not description:
        return {"error": "Please enter an expense description"}

    prediction = model.predict([description])[0]

    probabilities = model.predict_proba([description])[0]
    confidence = round(float(max(probabilities)) * 100, 2)

    return {
        "description": description,
        "predicted_category": prediction,
        "confidence": confidence
    }
