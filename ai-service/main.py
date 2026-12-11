
from fastapi import FastAPI
from pydantic import BaseModel, Field
from typing import List
from sklearn.ensemble import RandomForestRegressor
import numpy as np

app = FastAPI(
    title="EduTwin AI Prediction Service",
    version="3.0.0"
)

# Demo training data
X = np.array([
    [50, 45, 1],
    [60, 55, 2],
    [65, 60, 3],
    [70, 65, 3],
    [75, 72, 4],
    [80, 78, 4],
    [85, 85, 5],
    [90, 90, 6],
    [95, 95, 7],
    [55, 50, 2],
    [72, 70, 4],
    [88, 82, 5],
], dtype=float)

y = np.array([
    42, 52, 57, 62, 70, 76,
    84, 91, 97, 48, 68, 86
], dtype=float)

model = RandomForestRegressor(
    n_estimators=100,
    random_state=42
)

model.fit(X, y)


# Subject data model
class SubjectData(BaseModel):
    subject: str
    marks: float = Field(ge=0, le=100)


# Student input model
class StudentData(BaseModel):
    attendance: float = Field(ge=0, le=100)
    previous_marks: float = Field(ge=0, le=100)
    study_hours: float = Field(ge=0, le=24)
    subjects: List[SubjectData] = []


@app.get("/")
def home():
    return {
        "message": "EduTwin AI prediction service is running",
        "version": "3.0.0"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "modelLoaded": True
    }


@app.post("/predict")
def predict(data: StudentData):

    # Existing Random Forest prediction
    features = np.array([[
        data.attendance,
        data.previous_marks,
        data.study_hours
    ]])

    predicted_marks = float(
        np.clip(model.predict(features)[0], 0, 100)
    )

    predicted_marks = round(predicted_marks, 1)

    # Risk classification
    if data.attendance < 60 or data.previous_marks < 40:
        risk = "High"
    elif data.attendance < 75 or data.previous_marks < 60:
        risk = "Medium"
    else:
        risk = "Low"

    # Existing general recommendations
    recommendations = []

    if data.attendance < 75:
        recommendations.append(
            "Improve attendance and attend classes regularly."
        )

    if data.previous_marks < 60:
        recommendations.append(
            "Revise difficult topics and practise previous questions."
        )
    elif data.previous_marks < 80:
        recommendations.append(
            "Strengthen concepts with regular practice tests."
        )

    if data.study_hours < 2:
        recommendations.append(
            "Build a consistent daily study routine."
        )
    elif data.study_hours < 4:
        recommendations.append(
            "Consider adding focused revision time."
        )

    if not recommendations:
        recommendations.append(
            "Maintain your study routine, practise regularly, "
            "and review your progress."
        )

    # Subject-wise analysis
    subject_analysis = []
    subject_recommendations = []

    for item in data.subjects:

        if item.marks < 60:
            status = "Needs Improvement"
            advice = (
                f"Focus on {item.subject}. Revise basic concepts "
                "and practise questions regularly."
            )

        elif item.marks < 80:
            status = "Average"
            advice = (
                f"Improve your {item.subject} performance "
                "with regular practice and mock tests."
            )

        else:
            status = "Good"
            advice = (
                f"Good performance in {item.subject}. "
                "Continue practising advanced concepts."
            )

        subject_analysis.append({
            "subject": item.subject,
            "marks": item.marks,
            "status": status
        })

        subject_recommendations.append(advice)

    # Calculate subject average and weakest subject
    if data.subjects:

        subject_average = round(
            sum(item.marks for item in data.subjects)
            / len(data.subjects),
            1
        )

        weakest = min(
            data.subjects,
            key=lambda item: item.marks
        )

        weakest_subject = weakest.subject

    else:
        subject_average = None
        weakest_subject = None

    return {
        "predictedMarks": predicted_marks,
        "riskLevel": risk,
        "recommendation": " ".join(recommendations),
        "modelType": "RandomForestRegressor demo",

        "averageMarks": subject_average,
        "weakestSubject": weakest_subject,
        "totalSubjects": len(data.subjects),

        "subjectAnalysis": subject_analysis,
        "subjectRecommendations": subject_recommendations,

        "inputs": {
            "attendance": data.attendance,
            "previousMarks": data.previous_marks,
            "studyHours": data.study_hours
        },

        "disclaimer": (
            "Experimental estimate based on demo training data; "
            "not a guaranteed academic result."
        )
    }
