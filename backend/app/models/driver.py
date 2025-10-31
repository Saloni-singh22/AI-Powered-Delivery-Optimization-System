from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from .base import VehicleType, Availability, Location, Contact, PyObjectId
from bson import ObjectId


class DriverBase(BaseModel):
    name: str = Field(..., description="Driver name")
    vehicle_type: VehicleType = Field(..., description="Vehicle type")
    availability: Availability = Field(..., description="Driver availability")
    current_location: Location = Field(..., description="Current driver location")
    capacity: int = Field(..., description="Driver capacity (max orders)")


class DriverCreate(DriverBase):
    pass


class DriverUpdate(BaseModel):
    name: Optional[str] = None
    vehicle_type: Optional[VehicleType] = None
    availability: Optional[Availability] = None
    current_location: Optional[Location] = None
    capacity: Optional[int] = None


class Driver(DriverBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    driver_id: str = Field(..., description="Unique driver identifier")
    created_at: datetime = Field(default_factory=datetime.utcnow, description="Creation timestamp")
    updated_at: datetime = Field(default_factory=datetime.utcnow, description="Last update timestamp")
    
    class Config:
        allow_population_by_field_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
        schema_extra = {
            "example": {
                "driver_id": "driver_123",
                "name": "John Doe",
                "vehicle_type": "car",
                "availability": {
                    "shift_start": "2024-01-01T09:00:00Z",
                    "shift_end": "2024-01-01T17:00:00Z"
                },
                "current_location": {
                    "lat": 32.7767,
                    "lng": -96.7970,
                    "address": "Downtown Dallas"
                },
                "capacity": 10
            }
        }


class DriverResponse(Driver):
    driver_id: str
    created_at: datetime
    updated_at: datetime
