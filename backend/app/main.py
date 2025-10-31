from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import asyncio

from app.core.config import settings
from app.core.database import connect_to_mongo, close_mongo_connection
from app.core.neo4j_connection import connect_to_neo4j, close_neo4j_connection
from app.services.websocket_manager import websocket_manager

# Import routers
from app.routers import orders, drivers, dashboard


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan events"""
    # Startup
    print("🚀 Starting Last Mile Delivery Optimization API...")
    
    try:
        # Connect to databases
        await connect_to_mongo()
        await connect_to_neo4j()
        
        # Start WebSocket manager
        await websocket_manager.start_message_processor()
        
        print("✅ Application started successfully!")
        
    except Exception as e:
        print(f"❌ Failed to start application: {e}")
        raise
    
    yield
    
    # Shutdown
    print("🔄 Shutting down application...")
    await websocket_manager.stop_message_processor()
    await close_mongo_connection()
    await close_neo4j_connection()
    print("✅ Application shutdown complete!")


# Create FastAPI app
app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="AI-Powered Micro-Adaptive Last-Mile Delivery Engine for Walmart Sparkathon 2025",
    lifespan=lifespan
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Health check endpoint
@app.get("/")
async def root():
    """Root endpoint - health check"""
    return {
        "message": "Last Mile Delivery Optimization API",
        "version": settings.app_version,
        "status": "healthy",
        "docs": "/docs",
        "websocket": "/dashboard/ws"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "timestamp": "2024-01-01T00:00:00Z",
        "services": {
            "mongodb": "connected",
            "neo4j": "connected",
            "websocket": "active"
        }
    }


# Include routers
app.include_router(orders.router, prefix="/api/v1")
app.include_router(drivers.router, prefix="/api/v1")
app.include_router(dashboard.router, prefix="/api/v1")


# Demo data creation endpoint
@app.post("/api/v1/demo/create_sample_data")
async def create_sample_data():
    """Create sample data for demo purposes"""
    try:
        from app.core.database import get_drivers_collection, get_orders_collection, get_customers_collection
        from app.models.driver import Driver
        from app.models.order import Order
        from app.models.customer import Customer
        from app.models.base import Location, Contact, Timeslot, Preferences, Availability, VehicleType, Priority
        from datetime import datetime, timedelta
        
        # Create sample customers
        customers_collection = await get_customers_collection()
        
        sample_customers = [
            Customer(
                customer_id="customer_001",
                name="Sarah Johnson",
                contact=Contact(phone="+1-214-555-0001", email="sarah.johnson@example.com"),
                default_addresses=[
                    Location(lat=32.7767, lng=-96.7970, address="123 Main St, Dallas, TX 75201")
                ]
            ),
            Customer(
                customer_id="customer_002",
                name="Mike Chen",
                contact=Contact(phone="+1-214-555-0002", email="mike.chen@example.com"),
                default_addresses=[
                    Location(lat=32.7831, lng=-96.8067, address="456 Oak Ave, Dallas, TX 75202")
                ]
            ),
            Customer(
                customer_id="customer_003",
                name="Lisa Rodriguez",
                contact=Contact(phone="+1-214-555-0003", email="lisa.rodriguez@example.com"),
                default_addresses=[
                    Location(lat=32.7699, lng=-96.8099, address="789 Pine St, Dallas, TX 75203")
                ]
            )
        ]
        
        # Insert customers
        for customer in sample_customers:
            await customers_collection.replace_one(
                {"customer_id": customer.customer_id},
                customer.dict(by_alias=True),
                upsert=True
            )
        
        # Create sample drivers
        drivers_collection = await get_drivers_collection()
        
        sample_drivers = [
            Driver(
                driver_id="driver_001",
                name="John Martinez",
                vehicle_type=VehicleType.CAR,
                availability=Availability(
                    shift_start=datetime.utcnow().replace(hour=9, minute=0, second=0, microsecond=0),
                    shift_end=datetime.utcnow().replace(hour=17, minute=0, second=0, microsecond=0)
                ),
                current_location=Location(lat=32.7767, lng=-96.7970, address="Downtown Dallas"),
                capacity=10
            ),
            Driver(
                driver_id="driver_002",
                name="Anna Thompson",
                vehicle_type=VehicleType.TRUCK,
                availability=Availability(
                    shift_start=datetime.utcnow().replace(hour=8, minute=0, second=0, microsecond=0),
                    shift_end=datetime.utcnow().replace(hour=16, minute=0, second=0, microsecond=0)
                ),
                current_location=Location(lat=32.7900, lng=-96.8100, address="North Dallas"),
                capacity=15
            ),
            Driver(
                driver_id="driver_003",
                name="Carlos Garcia",
                vehicle_type=VehicleType.BIKE,
                availability=Availability(
                    shift_start=datetime.utcnow().replace(hour=10, minute=0, second=0, microsecond=0),
                    shift_end=datetime.utcnow().replace(hour=18, minute=0, second=0, microsecond=0)
                ),
                current_location=Location(lat=32.7600, lng=-96.7800, address="South Dallas"),
                capacity=5
            )
        ]
        
        # Insert drivers
        for driver in sample_drivers:
            await drivers_collection.replace_one(
                {"driver_id": driver.driver_id},
                driver.dict(by_alias=True),
                upsert=True
            )
        
        # Create sample orders
        orders_collection = await get_orders_collection()
        
        sample_orders = [
            Order(
                order_id="order_001",
                customer_id="customer_001",
                pickup_location=Location(lat=32.7767, lng=-96.7970, address="Walmart Store - Downtown Dallas"),
                delivery_address=Location(lat=32.7831, lng=-96.8067, address="123 Main St, Dallas, TX 75201"),
                preferences=Preferences(
                    timeslot=Timeslot(
                        from_time=datetime.utcnow() + timedelta(hours=2),
                        to_time=datetime.utcnow() + timedelta(hours=4)
                    ),
                    delivery_notes="Leave at front door",
                    priority=Priority.NORMAL
                ),
                assigned_driver_id="driver_001"
            ),
            Order(
                order_id="order_002",
                customer_id="customer_002",
                pickup_location=Location(lat=32.7900, lng=-96.8100, address="Walmart Store - North Dallas"),
                delivery_address=Location(lat=32.7699, lng=-96.8099, address="456 Oak Ave, Dallas, TX 75202"),
                preferences=Preferences(
                    timeslot=Timeslot(
                        from_time=datetime.utcnow() + timedelta(hours=1),
                        to_time=datetime.utcnow() + timedelta(hours=3)
                    ),
                    delivery_notes="Call when arriving",
                    priority=Priority.HIGH
                ),
                assigned_driver_id="driver_002"
            ),
            Order(
                order_id="order_003",
                customer_id="customer_003",
                pickup_location=Location(lat=32.7600, lng=-96.7800, address="Walmart Store - South Dallas"),
                delivery_address=Location(lat=32.7767, lng=-96.7970, address="789 Pine St, Dallas, TX 75203"),
                preferences=Preferences(
                    timeslot=Timeslot(
                        from_time=datetime.utcnow() + timedelta(hours=3),
                        to_time=datetime.utcnow() + timedelta(hours=5)
                    ),
                    delivery_notes="Leave with concierge",
                    priority=Priority.NORMAL
                )
            )
        ]
        
        # Insert orders
        for order in sample_orders:
            await orders_collection.replace_one(
                {"order_id": order.order_id},
                order.dict(by_alias=True),
                upsert=True
            )
        
        return {
            "message": "Sample data created successfully",
            "data": {
                "customers": len(sample_customers),
                "drivers": len(sample_drivers),
                "orders": len(sample_orders)
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating sample data: {str(e)}")


# Error handlers
@app.exception_handler(404)
async def not_found_handler(request, exc):
    return {
        "error": "Not Found",
        "message": "The requested resource was not found",
        "status_code": 404
    }


@app.exception_handler(500)
async def internal_error_handler(request, exc):
    return {
        "error": "Internal Server Error",
        "message": "An unexpected error occurred",
        "status_code": 500
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
