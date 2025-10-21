# ===============================
# 🌾 Oilseed Forecast AI Backend (FastAPI + Prophet)
# ===============================
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from prophet import Prophet
import pandas as pd
import json

app = FastAPI()

# ===== Define Input Schema =====
class ForecastRequest(BaseModel):
    commodity: str
    region: str
    periods: int

# ===== Example Data Source =====
# Replace this with your real dataset or database fetch
def load_commodity_data(commodity: str, region: str):
    try:
        # Example synthetic data
        dates = pd.date_range(start="2020-01-01", periods=60, freq="M")
        prices = pd.Series(range(60)) * 10 + 200  # sample data
        df = pd.DataFrame({"ds": dates, "y": prices})
        return df
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading data: {str(e)}")

# ===== Forecast Endpoint =====
@app.post("/forecast")
def forecast(request: ForecastRequest):
    try:
        df = load_commodity_data(request.commodity, request.region)

        model = Prophet()
        model.fit(df)

        future = model.make_future_dataframe(periods=request.periods, freq="M")
        forecast = model.predict(future)

        result = forecast[["ds", "yhat", "yhat_lower", "yhat_upper"]].tail(request.periods)

        return result.to_dict(orient="records")

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
