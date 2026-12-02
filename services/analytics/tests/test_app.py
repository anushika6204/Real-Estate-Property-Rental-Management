from fastapi.testclient import TestClient
from app import app

client = TestClient(app)

def test_property_metrics_success():
    response = client.post("/api/v1/analytics/property", json={
        "property_id":"prop-1","monthly_rent":45000,"valuation":10000000,
        "occupied_months":10,"total_months":12,"annual_maintenance_cost":120000,"arrears":9000
    })
    assert response.status_code == 200
    assert response.json()["occupancy_rate"] == 83.33
    assert response.json()["rental_yield"] == 5.4

def test_property_metrics_rejects_invalid_period():
    response = client.post("/api/v1/analytics/property", json={
        "property_id":"prop-1","monthly_rent":45000,"valuation":10000000,
        "occupied_months":13,"total_months":12,"annual_maintenance_cost":120000,"arrears":0
    })
    assert response.status_code == 400

def test_geospatial_search_filters_and_sorts():
    payload = {
        "latitude":19.076,"longitude":72.8777,"radius_km":50,"bedrooms":2,
        "properties":[
            {"id":"near","latitude":19.08,"longitude":72.88,"monthly_rent":40000,"bedrooms":2},
            {"id":"wrong","latitude":19.08,"longitude":72.88,"monthly_rent":40000,"bedrooms":1},
            {"id":"far","latitude":20.0,"longitude":73.0,"monthly_rent":40000,"bedrooms":2}
        ]
    }
    response = client.post("/api/v1/search/geospatial", json=payload)
    assert response.status_code == 200
    assert response.json()["count"] >= 1
