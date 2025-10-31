from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from .base import Location, Contact, PyObjectId
from bson import ObjectId


class CustomerBase(BaseModel):
    name: str = Field(..., description="Customer name")
    contact: Contact = Field(..., description="Customer contact information")
    default_addresses: List[Location] = Field(default=[], description="Default delivery addresses")


class CustomerCreate(CustomerBase):
    pass


class CustomerUpdate(BaseModel):
    name: Optional[str] = None
    contact: Optional[Contact] = None
    default_addresses: Optional[List[Location]] = None


class Customer(CustomerBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    customer_id: str = Field(..., description="Unique customer identifier")
    created_at: datetime = Field(default_factory=datetime.utcnow, description="Creation timestamp")
    updated_at: datetime = Field(default_factory=datetime.utcnow, description="Last update timestamp")
    
    class Config:
        allow_population_by_field_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
        schema_extra = {
            "example": {
                "customer_id": "customer_123",
                "name": "Jane Smith",
                "contact": {
                    "phone": "+1234567890",
                    "email": "jane.smith@example.com"
                },
                "default_addresses": [
                    {
                        "lat": 32.7767,
                        "lng": -96.7970,
                        "address": "123 Main St, Dallas, TX"
                    }
                ]
            }
        }


class CustomerResponse(Customer):
    customer_id: str
    created_at: datetime
    updated_at: datetime
