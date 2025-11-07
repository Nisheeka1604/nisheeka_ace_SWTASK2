from pydantic import BaseModel
from datetime import datetime
from typing import Optional

# Water Quality Schemas
class WaterQualityBase(BaseModel):
    node_id: str
    tds: float
    turbidity: float
    ph: float
    temperature: float

class WaterQualityCreate(WaterQualityBase):
    pass

class WaterQuality(WaterQualityBase):
    class Config:
        from_attributes = True

# Air Quality Schemas
class AirQualityBase(BaseModel):
    node_id: str
    pm2_5: float
    pm10: float
    temperature: float
    humidity: float
    relative_humidity: float
    co2: float
    noise: float

class AirQualityCreate(AirQualityBase):
    pass

class AirQuality(AirQualityBase):
    class Config:
        from_attributes = True
