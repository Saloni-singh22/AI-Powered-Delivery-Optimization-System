from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum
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


class OrderStatus(str, Enum):
    PLACED = "PLACED"
    ACCEPTED = "ACCEPTED"
    ENROUTE = "ENROUTE"
    DELIVERED = "DELIVERED"
    CANCELLED = "CANCELLED"
    FAILED = "FAILED"


class Priority(str, Enum):
    LOW = "LOW"
    NORMAL = "NORMAL"
    HIGH = "HIGH"


class VehicleType(str, Enum):
    BIKE = "bike"
    CAR = "car"
    TRUCK = "truck"


class EventType(str, Enum):
    PLACED = "PLACED"
    UPDATED = "UPDATED"
    DELIVERED = "DELIVERED"
    FAILED = "FAILED"
    ISSUE_REPORTED = "ISSUE_REPORTED"


class Location(BaseModel):
    lat: float = Field(..., description="Latitude")
    lng: float = Field(..., description="Longitude")
    address: str = Field(..., description="Address string")


class Contact(BaseModel):
    phone: str = Field(..., description="Phone number")
    email: str = Field(..., description="Email address")


class Timeslot(BaseModel):
    from_time: datetime = Field(..., alias="from", description="Start time")
    to_time: datetime = Field(..., alias="to", description="End time")


class Preferences(BaseModel):
    timeslot: Timeslot
    delivery_notes: str = Field(default="", description="Delivery instructions")
    priority: Priority = Field(default=Priority.NORMAL, description="Order priority")


class Availability(BaseModel):
    shift_start: datetime = Field(..., description="Shift start time")
    shift_end: datetime = Field(..., description="Shift end time")
