from math import asin, cos, radians, sin, sqrt
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="PropertySphere Analytics", version="1.0.0")

class PropertyMetrics(BaseModel):
    property_id: str
    monthly_rent: float = Field(gt=0)
    valuation: float = Field(gt=0)
    occupied_months: int = Field(ge=0)
    total_months: int = Field(gt=0)
    annual_maintenance_cost: float = Field(ge=0)
    arrears: float = Field(ge=0)

class MetricsResponse(BaseModel):
    occupancy_rate: float
    rental_yield: float
    maintenance_cost_ratio: float
    arrears: float
    estimated_valuation: float

class GeoProperty(BaseModel):
    id: str
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    monthly_rent: float = Field(gt=0)
    bedrooms: int = Field(ge=0)

class GeoSearch(BaseModel):
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    radius_km: float = Field(gt=0, le=500)
    max_rent: float | None = Field(default=None, gt=0)
    bedrooms: int | None = Field(default=None, ge=0)
    properties: list[GeoProperty] = Field(default_factory=list)

def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    lat1, lon1, lat2, lon2 = map(radians, (lat1, lon1, lat2, lon2))
    dlat, dlon = lat2 - lat1, lon2 - lon1
    h = sin(dlat / 2)**2 + cos(lat1) * cos(lat2) * sin(dlon / 2)**2
    return 6371.0 * 2 * asin(sqrt(h))

@app.get("/health")
def health():
    return {"status": "ok", "service": "property-analytics"}

@app.post("/api/v1/analytics/property", response_model=MetricsResponse)
def calculate_property_metrics(data: PropertyMetrics):
    if data.occupied_months > data.total_months:
        raise HTTPException(status_code=400, detail="occupied_months cannot exceed total_months")
    occupancy = data.occupied_months / data.total_months
    annual_rent = data.monthly_rent * 12
    return MetricsResponse(
        occupancy_rate=round(occupancy * 100, 2),
        rental_yield=round((annual_rent / data.valuation) * 100, 2),
        maintenance_cost_ratio=round((data.annual_maintenance_cost / data.valuation) * 100, 2),
        arrears=data.arrears,
        estimated_valuation=data.valuation
    )

@app.post("/api/v1/search/geospatial")
def geospatial_search(search: GeoSearch):
    matches = []
    for prop in search.properties:
        if search.max_rent is not None and prop.monthly_rent > search.max_rent:
            continue
        if search.bedrooms is not None and prop.bedrooms != search.bedrooms:
            continue
        distance = haversine_km(search.latitude, search.longitude, prop.latitude, prop.longitude)
        if distance <= search.radius_km:
            matches.append({"id": prop.id, "distance_km": round(distance, 3)})
    return {"count": len(matches), "results": sorted(matches, key=lambda item: item["distance_km"])}
