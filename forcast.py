import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from datetime import datetime, timedelta
import random

# --- 1. FastAPI Setup ---
app = FastAPI(
    title="Oilseed Forecast Mock API",
    description="A mock service to simulate price forecasting for Express/HTML frontend.",
    version="1.0.0"
)

# Allow CORS for development, especially when running Express and FastAPI separately
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- 2. Pydantic Models for Data Structure (Input/Output) ---

class ForecastRequest(BaseModel):
    """Defines the expected input structure from the Express proxy."""
    commodity: str = Field(..., description="E.g., Soybean Oil, Palm Oil")
    region: str = Field(..., description="E.g., Global, Europe")
    periods: int = Field(..., description="Number of months to forecast (e.g., 3, 6, 12)")

class ForecastDataPoint(BaseModel):
    """Defines the structure for a single month's forecast."""
    month: str
    price: float

class ForecastResponse(BaseModel):
    """Defines the overall response structure."""
    message: str
    forecast: list[ForecastDataPoint]


# --- 3. Mock Forecast Logic ---

def generate_mock_forecast(commodity: str, periods: int) -> list[ForecastDataPoint]:
    """Generates a list of simulated price data points."""
    
    # Determine a base price and volatility based on the commodity
    if "Soybean" in commodity:
        base_price = 1200
        volatility = 50
    elif "Palm" in commodity:
        base_price = 950
        volatility = 40
    elif "Rapeseed" in commodity:
        base_price = 1100
        volatility = 35
    elif "Sunflower" in commodity:
        base_price = 1350
        volatility = 60
    else:
        base_price = 1000
        volatility = 45

    forecast_list = []
    
    # Start forecasting from the next month
    current_date = datetime.now().replace(day=1) + timedelta(days=32)
    current_date = current_date.replace(day=1) 
    
    current_price = base_price

    for i in range(periods):
        # Calculate the future month
        future_date = current_date + timedelta(days=30 * i)
        month_str = future_date.strftime("%b %Y")
        
        # Simulate price movement: random change +/- 2% of volatility
        price_change = random.uniform(-0.02, 0.02) * volatility 
        current_price += price_change
        
        # Ensure price remains positive and realistic
        current_price = max(base_price * 0.8, current_price) 
        
        forecast_list.append(
            ForecastDataPoint(
                month=month_str,
                price=current_price
            )
        )
        
    return forecast_list


# --- 4. API Endpoint ---

@app.post("/forecast", response_model=ForecastResponse)
async def get_forecast(request: ForecastRequest):
    """Handles the forecast request and returns mock data."""
    
    # Simulate processing time (optional, but good for UX feedback)
    import asyncio
    await asyncio.sleep(random.uniform(0.5, 1.5)) 
    
    forecast_data = generate_mock_forecast(request.commodity, request.periods)
    
    return ForecastResponse(
        message=f"Forecast for {request.commodity} in {request.region} over {request.periods} months complete.",
        forecast=forecast_data
    )


# --- 5. Server Run Configuration ---

if __name__ == "__main__":
    # The server must run on port 8000 to match the hardcoded URL in your Express proxy
    uvicorn.run(app, host="0.0.0.0", port=8000)