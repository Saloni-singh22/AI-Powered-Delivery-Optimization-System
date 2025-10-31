from fastapi import APIRouter, HTTPException, BackgroundTasks, WebSocket, WebSocketDisconnect
from typing import List, Dict, Any
from datetime import datetime, timedelta
import uuid
import json

from app.models.driver import Driver, DriverCreate, DriverUpdate, DriverResponse
from app.core.database import get_drivers_collection, get_orders_collection
from app.services.websocket_manager import websocket_manager
from app.services.route_optimization import route_optimizer


router = APIRouter(prefix="/drivers", tags=["drivers"])


@router.post("/", response_model=DriverResponse)
async def create_driver(driver_data: DriverCreate):
    """Create a new driver"""
    try:
        drivers_collection = await get_drivers_collection()
        
        # Generate unique driver ID
        driver_id = f"driver_{uuid.uuid4().hex[:8]}"
        
        # Create driver object
        driver = Driver(
            driver_id=driver_id,
            name=driver_data.name,
            vehicle_type=driver_data.vehicle_type,
            availability=driver_data.availability,
            current_location=driver_data.current_location,
            capacity=driver_data.capacity,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        
        # Insert into database
        result = await drivers_collection.insert_one(driver.dict(by_alias=True))
        
        if result.inserted_id:
            return DriverResponse(**driver.dict())
        
        raise HTTPException(status_code=500, detail="Failed to create driver")
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{driver_id}", response_model=DriverResponse)
async def get_driver(driver_id: str):
    """Get driver by ID"""
    try:
        drivers_collection = await get_drivers_collection()
        driver = await drivers_collection.find_one({"driver_id": driver_id})
        
        if not driver:
            raise HTTPException(status_code=404, detail="Driver not found")
        
        return DriverResponse(**driver)
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{driver_id}/route")
async def get_driver_route(driver_id: str):
    """Get driver's current route and assigned orders"""
    try:
        drivers_collection = await get_drivers_collection()
        orders_collection = await get_orders_collection()
        
        # Check if driver exists
        driver = await drivers_collection.find_one({"driver_id": driver_id})
        if not driver:
            raise HTTPException(status_code=404, detail="Driver not found")
        
        # Get assigned orders
        assigned_orders = await orders_collection.find(
            {"assigned_driver_id": driver_id}
        ).to_list(length=None)
        
        # Mock route optimization result (in real implementation, this would use Neo4j)
        route_stops = []
        total_distance = 0
        total_time = 0
        
        for order in assigned_orders:
            # Add pickup stop
            route_stops.append({
                "order_id": order["order_id"],
                "type": "pickup",
                "location": order["pickup_location"],
                "estimated_arrival": "2024-01-01T14:00:00Z",
                "status": "pending"
            })
            
            # Add delivery stop
            route_stops.append({
                "order_id": order["order_id"],
                "type": "delivery",
                "location": order["delivery_address"],
                "estimated_arrival": "2024-01-01T14:30:00Z",
                "status": "pending",
                "timeslot": order["preferences"]["timeslot"],
                "delivery_notes": order["preferences"]["delivery_notes"]
            })
            
            total_distance += 10.5  # Mock distance
            total_time += 900  # Mock time in seconds
        
        return {
            "driver_id": driver_id,
            "driver_name": driver["name"],
            "vehicle_type": driver["vehicle_type"],
            "current_location": driver["current_location"],
            "route_stops": route_stops,
            "total_distance_km": total_distance,
            "total_time_minutes": total_time // 60,
            "orders_count": len(assigned_orders),
            "route_status": "optimized",
            "last_updated": datetime.utcnow().isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{driver_id}/location")
async def update_driver_location(driver_id: str, location_data: Dict[str, float], background_tasks: BackgroundTasks):
    """Update driver's current location (GPS tracking)"""
    try:
        drivers_collection = await get_drivers_collection()
        
        # Validate location data
        if "lat" not in location_data or "lng" not in location_data:
            raise HTTPException(status_code=400, detail="Invalid location data")
        
        # Update driver location
        result = await drivers_collection.update_one(
            {"driver_id": driver_id},
            {
                "$set": {
                    "current_location.lat": location_data["lat"],
                    "current_location.lng": location_data["lng"],
                    "updated_at": datetime.utcnow()
                }
            }
        )
        
        if result.modified_count > 0:
            # Broadcast location update via WebSocket
            await websocket_manager.broadcast_driver_update(
                driver_id,
                {"lat": location_data["lat"], "lng": location_data["lng"]},
                "moving"
            )
            
            # Trigger route optimization if needed
            background_tasks.add_task(check_route_optimization_needed, driver_id)
            
            return {"message": "Location updated successfully"}
        
        raise HTTPException(status_code=404, detail="Driver not found")
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{driver_id}/event")
async def log_driver_event(driver_id: str, event_data: Dict[str, Any], background_tasks: BackgroundTasks):
    """Log driver events (pickup, delivery, issue)"""
    try:
        event_type = event_data.get("event_type")
        order_id = event_data.get("order_id")
        meta = event_data.get("meta", {})
        
        if not event_type:
            raise HTTPException(status_code=400, detail="Event type is required")
        
        # Update order status based on event
        if event_type == "PICKED_UP":
            await update_order_status(order_id, "ENROUTE")
        elif event_type == "DELIVERED":
            await update_order_status(order_id, "DELIVERED")
        elif event_type == "ISSUE_REPORTED":
            await update_order_status(order_id, "FAILED")
        
        # Broadcast event via WebSocket
        await websocket_manager.broadcast_message({
            "type": "driver_event",
            "driver_id": driver_id,
            "event_type": event_type,
            "order_id": order_id,
            "meta": meta,
            "timestamp": datetime.utcnow().isoformat()
        })
        
        # Trigger route optimization if order completed
        if event_type == "DELIVERED":
            background_tasks.add_task(trigger_route_reoptimization, driver_id)
        
        return {"message": f"Event {event_type} logged successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/", response_model=List[DriverResponse])
async def get_all_drivers():
    """Get all drivers"""
    try:
        drivers_collection = await get_drivers_collection()
        drivers = await drivers_collection.find().to_list(length=None)
        
        return [DriverResponse(**driver) for driver in drivers]
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{driver_id}", response_model=DriverResponse)
async def update_driver(driver_id: str, driver_update: DriverUpdate):
    """Update driver information"""
    try:
        drivers_collection = await get_drivers_collection()
        
        # Prepare update data
        update_data = {}
        if driver_update.name:
            update_data["name"] = driver_update.name
        if driver_update.vehicle_type:
            update_data["vehicle_type"] = driver_update.vehicle_type
        if driver_update.availability:
            update_data["availability"] = driver_update.availability.dict()
        if driver_update.current_location:
            update_data["current_location"] = driver_update.current_location.dict()
        if driver_update.capacity:
            update_data["capacity"] = driver_update.capacity
        
        update_data["updated_at"] = datetime.utcnow()
        
        # Update driver
        result = await drivers_collection.update_one(
            {"driver_id": driver_id},
            {"$set": update_data}
        )
        
        if result.modified_count > 0:
            updated_driver = await drivers_collection.find_one({"driver_id": driver_id})
            return DriverResponse(**updated_driver)
        
        raise HTTPException(status_code=404, detail="Driver not found")
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.websocket("/{driver_id}/ws")
async def driver_websocket_endpoint(websocket: WebSocket, driver_id: str):
    """WebSocket endpoint for real-time driver updates"""
    connection_id = await websocket_manager.connect(
        websocket,
        client_type="driver",
        client_id=driver_id,
        user_info={"driver_id": driver_id, "role": "driver"}
    )
    
    try:
        while True:
            # Wait for messages from driver app
            data = await websocket.receive_text()
            message = json.loads(data)
            
            message_type = message.get("type")
            
            if message_type == "location_update":
                # Update driver location
                location_data = message.get("location", {})
                await update_driver_location(driver_id, location_data)
                
                # Broadcast location update
                await websocket_manager.send_driver_location_update(driver_id, location_data)
                
                # Send acknowledgment
                await websocket_manager.send_personal_message({
                    "type": "location_update_received",
                    "timestamp": datetime.utcnow().isoformat()
                }, connection_id)
                
            elif message_type == "order_status_update":
                # Update order status
                order_id = message.get("order_id")
                new_status = message.get("status")
                
                if order_id and new_status:
                    await update_order_status(order_id, new_status, driver_id)
                    
                    # Broadcast order status update
                    await websocket_manager.send_order_status_update(order_id, {
                        "status": new_status,
                        "driver_id": driver_id,
                        "updated_at": datetime.utcnow().isoformat()
                    })
                
            elif message_type == "request_route_update":
                # Send current route to driver
                route_data = await get_driver_route_data(driver_id)
                await websocket_manager.send_personal_message({
                    "type": "route_update",
                    "route_data": route_data
                }, connection_id)
                
            elif message_type == "ping":
                # Respond to ping
                await websocket_manager.send_personal_message({
                    "type": "pong",
                    "timestamp": datetime.utcnow().isoformat()
                }, connection_id)
                
    except WebSocketDisconnect:
        await websocket_manager.disconnect(connection_id, "driver_disconnect")
    except Exception as e:
        print(f"❌ [WebSocket] Driver {driver_id} error: {e}")
        await websocket_manager.disconnect(connection_id, "error")


async def update_driver_location(driver_id: str, location_data: Dict[str, Any]):
    """Update driver's current location"""
    try:
        drivers_collection = await get_drivers_collection()
        
        await drivers_collection.update_one(
            {"driver_id": driver_id},
            {
                "$set": {
                    "current_location": location_data,
                    "last_location_update": datetime.utcnow(),
                    "updated_at": datetime.utcnow()
                }
            }
        )
        
    except Exception as e:
        print(f"❌ Error updating driver location: {e}")


async def update_order_status(order_id: str, new_status: str, driver_id: str):
    """Update order status"""
    try:
        orders_collection = await get_orders_collection()
        
        await orders_collection.update_one(
            {"order_id": order_id},
            {
                "$set": {
                    "status": new_status,
                    "updated_by_driver": driver_id,
                    "updated_at": datetime.utcnow()
                }
            }
        )
        
    except Exception as e:
        print(f"❌ Error updating order status: {e}")


async def get_driver_route_data(driver_id: str) -> Dict[str, Any]:
    """Get driver's current route data"""
    try:
        drivers_collection = await get_drivers_collection()
        orders_collection = await get_orders_collection()
        
        # Get driver info
        driver = await drivers_collection.find_one({"driver_id": driver_id})
        if not driver:
            return {"error": "Driver not found"}
        
        # Get assigned orders
        assigned_orders = await orders_collection.find(
            {"assigned_driver_id": driver_id, "status": {"$in": ["ACCEPTED", "ENROUTE"]}}
        ).to_list(length=None)
        
        # Build route stops
        route_stops = []
        for order in assigned_orders:
            route_stops.extend([
                {
                    "order_id": order["order_id"],
                    "type": "pickup",
                    "location": order["pickup_location"],
                    "address": order["pickup_address"],
                    "status": "pending"
                },
                {
                    "order_id": order["order_id"],
                    "type": "delivery",
                    "location": order["delivery_address"]["coordinates"],
                    "address": order["delivery_address"]["full_address"],
                    "customer_name": order["customer_name"],
                    "status": "pending"
                }
            ])
        
        return {
            "driver_id": driver_id,
            "current_location": driver.get("current_location"),
            "route_stops": route_stops,
            "total_orders": len(assigned_orders),
            "estimated_completion_time": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        print(f"❌ Error getting driver route data: {e}")
        return {"error": "Failed to get route data"}


async def check_route_optimization_needed(driver_id: str):
    """Background task to check if route optimization is needed"""
    try:
        # This would contain logic to determine if routes need to be optimized
        # For now, we'll implement basic checks
        orders_collection = await get_orders_collection()
        
        # Check if driver has new orders or significant delays
        recent_orders = await orders_collection.find({
            "assigned_driver_id": driver_id,
            "status": "PLACED",
            "created_at": {"$gte": datetime.utcnow() - timedelta(minutes=10)}
        }).to_list(length=None)
        
        if recent_orders:
            print(f"🔄 New orders detected for driver {driver_id}, triggering optimization")
            await trigger_route_reoptimization(driver_id)
            
    except Exception as e:
        print(f"❌ Error checking route optimization for driver {driver_id}: {e}")


async def trigger_route_reoptimization(driver_id: str):
    """Background task to trigger route reoptimization for a specific driver"""
    try:
        print(f"🚀 Triggering route optimization for driver {driver_id}")
        
        # Get route optimization service
        optimization_result = await route_optimizer.optimize_single_driver_route(driver_id)
        
        # Broadcast the updated route
        await websocket_manager.send_route_optimization_update(optimization_result)
        
        print(f"✅ Route optimization completed for driver {driver_id}")
        
    except Exception as e:
        print(f"❌ Error in route optimization for driver {driver_id}: {e}")
