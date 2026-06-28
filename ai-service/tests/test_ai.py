from fastapi.testclient import TestClient
from app.main import app


client = TestClient(app)


def test_health():
    assert client.get("/health").json()["status"] == "healthy"


def test_priority_prediction():
    response = client.post("/v1/complaints/priority", json={"description": "danger broken road blocked"})
    assert response.status_code == 200
    assert response.json()["score"] >= 4


def test_predictive_maintenance():
    response = client.post("/v1/predict/predictive-maintenance", json={"category": "Road", "healthScore": 55, "value": 1000000})
    assert response.status_code == 200
    assert response.json()["type"] == "predictive-maintenance"
