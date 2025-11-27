from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

app = FastAPI(title="PrimeForecast AI")

# Allow frontend (localhost) to access backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For local testing
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request model
class ForecastRequest(BaseModel):
    values: List[float]
    periods: int

# Simple linear forecast function
def simple_forecast(values: List[float], periods: int) -> List[float]:
    """
    Generates a simple forecast by calculating the average of the last two points repeatedly.
    """
    forecast = []
    temp_values = values.copy()
    for _ in range(periods):
        avg = sum(temp_values[-2:]) / 2  # simple rolling average
        forecast.append(round(avg, 2))
        temp_values.append(avg)
    return forecast

@app.post("/forecast")
def forecast(data: ForecastRequest):
    result = simple_forecast(data.values, data.periods)
    return {"forecast_result": result}


