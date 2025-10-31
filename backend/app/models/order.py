from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from .base import OrderStatus, Priority, Location, Preferences
from bson import ObjectId


class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid objectid")
        return ObjectId(v)

    @classmethod
    def __modify_schema__(cls, field_schema):
        field_schema.update(type="string")


class OrderBase(BaseModel):
    customer_id: str = Field(..., description="Customer ID")
    pickup_location: Location = Field(..., description="Pickup location")
    delivery_address: Location = Field(..., description="Delivery address")
    preferences: Preferences = Field(..., description="Order preferences")


class OrderCreate(OrderBase):
    pass


class OrderUpdate(BaseModel):
    preferences: Optional[Preferences] = None
    delivery_address: Optional[Location] = None


class Order(OrderBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    order_id: str = Field(..., description="Unique order identifier")
    status: OrderStatus = Field(default=OrderStatus.PLACED, description="Order status")
    assigned_driver_id: Optional[str] = Field(None, description="Assigned driver ID")
    created_at: datetime = Field(default_factory=datetime.utcnow, description="Creation timestamp")
    updated_at: datetime = Field(default_factory=datetime.utcnow, description="Last update timestamp")
    
    class Config:
        allow_population_by_field_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
        schema_extra = {
            "example": {
                "customer_id": "customer_123",
                "pickup_location": {
                    "lat": 32.7767,
                    "lng": -96.7970,
                    "address": "123 Main St, Dallas, TX"
                },
                "delivery_address": {
                    "lat": 32.7831,
                    "lng": -96.8067,
                    "address": "456 Oak St, Dallas, TX"
                },
                "preferences": {
                    "timeslot": {
                        "from": "2024-01-01T14:00:00Z",
                        "to": "2024-01-01T16:00:00Z"
                    },
                    "delivery_notes": "Leave at gate",
                    "priority": "NORMAL"
                }
            }
        }


class OrderResponse(Order):
    order_id: str
    status: OrderStatus
    assigned_driver_id: Optional[str]
    created_at: datetime
    updated_at: datetime
