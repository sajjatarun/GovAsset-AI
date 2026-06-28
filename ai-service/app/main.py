from __future__ import annotations

import math
import re
from datetime import date, timedelta
from typing import Any

import cv2
import numpy as np
from fastapi import FastAPI, File, UploadFile
from pydantic import BaseModel, Field
from sklearn.ensemble import IsolationForest, RandomForestRegressor
from xgboost import XGBClassifier

app = FastAPI(title="Public Asset Passport AI Service", version="1.0.0", openapi_url="/v1/openapi.json")


class PredictionRequest(BaseModel):
    assetId: str | None = None
    category: str = "asset"
    healthScore: float = Field(default=75, ge=0, le=100)
    value: float = Field(default=100000, ge=0)
    description: str | None = None


class PredictionResponse(BaseModel):
    type: str
    score: float
    recommendation: str


class RouteAlternative(BaseModel):
    label: str
    extraMinutes: float
    riskScore: int
    reason: str


class RouteAdvisoryResponse(BaseModel):
    routeHealthScore: int
    routeRiskScore: int
    estimatedDelayMinutes: float
    affectedAssets: int
    criticalAlerts: list[str]
    assets: list[dict[str, Any]]
    alternativeRoute: RouteAlternative
    infrastructureSummary: str
    recommendation: str


def clamp(value: float, low: float = 0, high: float = 100) -> float:
    return max(low, min(high, float(value)))


def text_priority(text: str) -> float:
    critical = len(re.findall(r"\b(collapse|danger|injury|flood|fire|broken|accident|blocked)\b", text.lower()))
    inconvenience = len(re.findall(r"\b(delay|noise|minor|slow|dirty)\b", text.lower()))
    return clamp(2 + critical * 2 + inconvenience * 0.5, 1, 5)


def localized_route_text(language: str, risk: int, affected: int, delay: float) -> tuple[str, str, str]:
    if language == "kn":
        summary = f"ಈ ಮಾರ್ಗದಲ್ಲಿ {affected} ಸಾರ್ವಜನಿಕ ಆಸ್ತಿಗಳು ಪರಿಶೀಲಿಸಲ್ಪಟ್ಟಿವೆ. ಅಪಾಯ ಅಂಕ {risk}/100."
        recommendation = "ಅಪಾಯ ಹೆಚ್ಚಿರುವ ಭಾಗಗಳಲ್ಲಿ ಎಚ್ಚರಿಕೆ ನೀಡಿ, ನಿರ್ವಹಣೆ ನಡೆಯುತ್ತಿರುವ ಪ್ರದೇಶಗಳಲ್ಲಿ ನಿಧಾನವಾಗಿ ಸಂಚರಿಸಿ."
        reason = "ಪರ್ಯಾಯ ಮಾರ್ಗದಲ್ಲಿ ಮೂಲಸೌಕರ್ಯ ಅಪಾಯ ಕಡಿಮೆ ಮತ್ತು ದೂರುಗಳ ಪ್ರಭಾವ ಕಡಿಮೆ."
    elif language == "hi":
        summary = f"इस मार्ग पर {affected} सार्वजनिक संपत्तियों का विश्लेषण किया गया है। जोखिम स्कोर {risk}/100 है।"
        recommendation = "उच्च जोखिम वाले हिस्सों पर चेतावनी जारी करें और रखरखाव क्षेत्रों में सावधानी रखें।"
        reason = "वैकल्पिक मार्ग में आधारभूत संरचना जोखिम कम है और शिकायतों का प्रभाव कम है।"
    else:
        summary = f"{affected} public assets were analyzed along this route. Infrastructure risk is {risk}/100."
        recommendation = "Issue preventive alerts for high-risk segments and slow down near maintenance zones."
        reason = "The alternate route is recommended because it has lower infrastructure risk and fewer active disruptions."
    return summary, recommendation, f"{reason} Estimated added delay is {round(delay, 1)} minutes."


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "healthy"}


@app.post("/v1/complaints/priority", response_model=PredictionResponse)
def complaint_priority(payload: dict[str, Any]) -> PredictionResponse:
    description = str(payload.get("description", ""))
    score = text_priority(description)
    return PredictionResponse(type="priority-prediction", score=score, recommendation="Escalate immediately" if score >= 4 else "Assign to normal service queue")


@app.post("/v1/predict/{prediction_type}", response_model=PredictionResponse)
def predict(prediction_type: str, payload: PredictionRequest) -> PredictionResponse:
    health = payload.healthScore
    value_factor = math.log10(float(payload.value) + 10) * 3
    if prediction_type in {"health", "asset-health-score"}:
        score = clamp(health - value_factor * 0.2)
        rec = "Schedule inspection" if score < 70 else "Maintain routine monitoring"
    elif prediction_type in {"maintenance", "predictive-maintenance"}:
        score = clamp(100 - health + value_factor)
        rec = "Create preventive maintenance work order" if score > 45 else "No immediate intervention required"
    elif prediction_type in {"budget", "budget-forecasting"}:
        score = round(float(payload.value) * (1 + (100 - health) / 300), 2)
        rec = "Reserve contingency budget based on deteriorating condition"
    elif prediction_type in {"fraud", "fraud-detection"}:
        model = IsolationForest(random_state=7, contamination=0.2)
        data = np.array([[50, 100000], [80, 120000], [65, 90000], [health, float(payload.value)]])
        model.fit(data)
        score = 85 if model.predict(data[-1:])[0] == -1 else 15
        rec = "Review procurement and contractor invoices" if score > 50 else "No anomalous spend pattern detected"
    elif prediction_type in {"contractor-risk", "contractor"}:
        model = XGBClassifier(n_estimators=4, max_depth=2, eval_metric="logloss")
        x = np.array([[90, 1], [75, 2], [40, 5], [55, 4]])
        y = np.array([0, 0, 1, 1])
        model.fit(x, y)
        score = float(model.predict_proba(np.array([[health, 3]]))[0][1] * 100)
        rec = "Require executive review before assignment" if score > 50 else "Contractor risk acceptable"
    elif prediction_type in {"climate-risk", "climate"}:
        score = clamp((100 - health) * 0.7 + (15 if payload.category.lower() in {"bridge", "road"} else 5))
        rec = "Prioritize drainage, heat, and flood resilience measures"
    else:
        score = clamp(100 - health)
        rec = "Use asset condition, complaints, and budget history for next action"
    return PredictionResponse(type=prediction_type, score=round(score, 2), recommendation=rec)


@app.post("/v1/recommendations", response_model=PredictionResponse)
def recommendations(payload: PredictionRequest) -> PredictionResponse:
    score = clamp(100 - payload.healthScore)
    return PredictionResponse(type="recommendation-engine", score=score, recommendation=f"Prioritize {payload.category} assets with recurring complaints and health below 70")


@app.post("/v1/forecast/budget")
def budget_forecast(payload: PredictionRequest) -> dict[str, Any]:
    base = float(payload.value) * 0.06
    return {"series": [{"date": str(date.today() + timedelta(days=30 * i)), "amount": round(base * (1.03**i), 2)} for i in range(1, 13)]}


@app.post("/v1/voice/intent")
def voice_intent(payload: dict[str, str]) -> dict[str, str]:
    transcript = payload.get("transcript", "").lower()
    intent = "create_complaint" if "complaint" in transcript or "report" in transcript else "search_asset"
    return {"intent": intent, "transcript": transcript}


@app.post("/v1/vision/asset-damage", response_model=PredictionResponse)
async def asset_damage(file: UploadFile = File(...)) -> PredictionResponse:
    raw = np.frombuffer(await file.read(), dtype=np.uint8)
    image = cv2.imdecode(raw, cv2.IMREAD_GRAYSCALE)
    if image is None:
        return PredictionResponse(type="computer-vision", score=0, recommendation="Invalid image")
    edges = cv2.Canny(image, 80, 160)
    score = clamp(float(edges.mean()) * 1.8)
    rec = "Detected visual deterioration; dispatch inspection" if score > 35 else "No significant damage pattern detected"
    return PredictionResponse(type="computer-vision", score=round(score, 2), recommendation=rec)


@app.post("/v1/drone/process", response_model=PredictionResponse)
async def drone_process(file: UploadFile = File(...)) -> PredictionResponse:
    result = await asset_damage(file)
    return PredictionResponse(type="drone-image-processing", score=result.score, recommendation=result.recommendation)


@app.post("/v1/satellite/monitoring", response_model=PredictionResponse)
def satellite_monitoring(payload: PredictionRequest) -> PredictionResponse:
    score = clamp(20 + (100 - payload.healthScore) * 0.6)
    return PredictionResponse(type="satellite-monitoring", score=score, recommendation="Compare latest imagery against prior surface condition")


@app.post("/v1/utility/coordination", response_model=PredictionResponse)
def utility_coordination(payload: PredictionRequest) -> PredictionResponse:
    score = clamp(40 + (10 if payload.category.lower() in {"road", "bridge"} else 0))
    return PredictionResponse(type="utility-coordination", score=score, recommendation="Notify water, power, telecom, and traffic departments before work order approval")


@app.post("/v1/digital-twin", response_model=PredictionResponse)
def digital_twin(payload: PredictionRequest) -> PredictionResponse:
    model = RandomForestRegressor(n_estimators=12, random_state=9)
    x = np.array([[100, 1], [80, 2], [60, 3], [40, 4]])
    y = np.array([5, 15, 35, 65])
    model.fit(x, y)
    score = float(model.predict(np.array([[payload.healthScore, 3]]))[0])
    return PredictionResponse(type="digital-twin", score=round(clamp(score), 2), recommendation="Simulated degradation supports next-quarter intervention planning")


@app.post("/v1/routes/advisory", response_model=RouteAdvisoryResponse)
def route_advisory(payload: dict[str, Any]) -> RouteAdvisoryResponse:
    assets = list(payload.get("assets", []))
    language = str(payload.get("language", "en"))
    duration = float(payload.get("durationMinutes", 0))
    complaints = sum(int(asset.get("activeComplaints", 0)) for asset in assets)
    maintenance = sum(int(asset.get("ongoingMaintenance", 0)) for asset in assets)
    low_health = sum(1 for asset in assets if float(asset.get("healthScore", 100)) < 65)
    critical = sum(1 for asset in assets if asset.get("riskLevel") == "critical")
    avg_health = sum(float(asset.get("healthScore", 100)) for asset in assets) / max(len(assets), 1)
    risk = int(clamp((100 - avg_health) * 0.55 + complaints * 4 + maintenance * 9 + low_health * 6 + critical * 12))
    health = int(clamp(100 - risk))
    delay = round(min(45, maintenance * 4 + complaints * 1.5 + critical * 5 + duration * 0.03), 1)
    alerts = list(payload.get("criticalAlerts", []))
    if critical:
        alerts.insert(0, f"{critical} critical infrastructure segments require attention")
    if maintenance:
        alerts.insert(0, f"{maintenance} assets have ongoing maintenance")
    if complaints:
        alerts.insert(0, f"{complaints} active complaints affect this route")
    summary, recommendation, reason = localized_route_text(language, risk, len(assets), delay)
    return RouteAdvisoryResponse(
        routeHealthScore=health,
        routeRiskScore=risk,
        estimatedDelayMinutes=delay,
        affectedAssets=len(assets),
        criticalAlerts=alerts[:10],
        assets=assets,
        alternativeRoute=RouteAlternative(label="Lower infrastructure risk route", extraMinutes=4 if risk >= 35 else 0, riskScore=max(0, risk - 18), reason=reason),
        infrastructureSummary=summary,
        recommendation=recommendation,
    )
