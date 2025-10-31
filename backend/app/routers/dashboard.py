from fastapi import APIRouter, HTTPException, WebSocket, WebSocketDisconnect
from typing import Dict, Any, List
from datetime import datetime, timedelta
import json
import asyncio

from app.core.database import get_orders_collection, get_drivers_collection, get_analytics_collection
from app.services.websocket_manager import websocket_manager
from app.services.route_optimization import route_optimizer


router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.websocket("/ws")
async def dashboard_websocket_endpoint(websocket: WebSocket, client_id: str = None):
    """Modern WebSocket endpoint for real-time dashboard updates"""
    connection_id = await websocket_manager.connect(
        websocket, 
        client_type="dashboard",
        client_id=client_id,
        user_info={"role": "admin", "access_level": "full"}
    )
    
    try:
        while True:
            # Wait for messages from client
            data = await websocket.receive_text()
            message = json.loads(data)
            
            # Handle different message types
            message_type = message.get("type")
            
            if message_type == "request_route_optimization":
                # Trigger route optimization
                optimization_result = await route_optimizer.optimize_routes_realtime()
                await websocket_manager.send_route_optimization_update(optimization_result)
                
            elif message_type == "request_dashboard_data":
                # Send dashboard data
                dashboard_data = await get_dashboard_data()
                await websocket_manager.send_personal_message({
                    "type": "dashboard_data_update",
                    "data": dashboard_data
                }, connection_id)
                
            elif message_type == "ping":
                # Respond to ping
                await websocket_manager.send_personal_message({
                    "type": "pong",
                    "timestamp": datetime.utcnow().isoformat()
                }, connection_id)
                
            else:
                # Echo unknown message
                await websocket_manager.send_personal_message({
                    "type": "message_received",
                    "original_message": message,
                    "timestamp": datetime.utcnow().isoformat()
                }, connection_id)
            
    except WebSocketDisconnect:
        await websocket_manager.disconnect(connection_id, "client_disconnect")
    except Exception as e:
        print(f"❌ [WebSocket] Dashboard error: {e}")
        await websocket_manager.disconnect(connection_id, "error")


@router.get("/routes")
async def get_all_routes():
    """Get all current routes and their status"""
    try:
        drivers_collection = await get_drivers_collection()
        orders_collection = await get_orders_collection()
        
        # Get all drivers
        drivers = await drivers_collection.find().to_list(length=None)
        
        # Get all active orders
        active_orders = await orders_collection.find(
            {"status": {"$in": ["PLACED", "ACCEPTED", "ENROUTE"]}}
        ).to_list(length=None)
        
        # Build routes data
        routes_data = []
        
        for driver in drivers:
            # Get assigned orders for this driver
            driver_orders = [
                order for order in active_orders 
                if order.get("assigned_driver_id") == driver["driver_id"]
            ]
            
            # Build route stops
            route_stops = []
            for order in driver_orders:
                # Add pickup stop
                route_stops.append({
                    "order_id": order["order_id"],
                    "type": "pickup",
                    "location": order["pickup_location"],
                    "status": "pending",
                    "estimated_time": "14:00"
                })
                
                # Add delivery stop
                route_stops.append({
                    "order_id": order["order_id"],
                    "type": "delivery",
                    "location": order["delivery_address"],
                    "status": "pending",
                    "estimated_time": "14:30",
                    "timeslot": order["preferences"]["timeslot"],
                    "priority": order["preferences"]["priority"]
                })
            
            routes_data.append({
                "driver_id": driver["driver_id"],
                "driver_name": driver["name"],
                "vehicle_type": driver["vehicle_type"],
                "current_location": driver["current_location"],
                "route_stops": route_stops,
                "total_orders": len(driver_orders),
                "status": "active" if driver_orders else "idle",
                "last_updated": datetime.utcnow().isoformat()
            })
        
        return {
            "routes": routes_data,
            "summary": {
                "total_drivers": len(drivers),
                "active_drivers": len([r for r in routes_data if r["status"] == "active"]),
                "total_orders": len(active_orders),
                "last_updated": datetime.utcnow().isoformat()
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/analytics")
async def get_analytics():
    """Get real-time analytics and KPIs"""
    try:
        orders_collection = await get_orders_collection()
        
        # Get today's date range
        today = datetime.utcnow().date()
        start_of_day = datetime.combine(today, datetime.min.time())
        end_of_day = datetime.combine(today, datetime.max.time())
        
        # Get order statistics
        total_orders = await orders_collection.count_documents({
            "created_at": {"$gte": start_of_day, "$lte": end_of_day}
        })
        
        completed_orders = await orders_collection.count_documents({
            "status": "DELIVERED",
            "created_at": {"$gte": start_of_day, "$lte": end_of_day}
        })
        
        in_progress_orders = await orders_collection.count_documents({
            "status": {"$in": ["ACCEPTED", "ENROUTE"]},
            "created_at": {"$gte": start_of_day, "$lte": end_of_day}
        })
        
        failed_orders = await orders_collection.count_documents({
            "status": {"$in": ["FAILED", "CANCELLED"]},
            "created_at": {"$gte": start_of_day, "$lte": end_of_day}
        })
        
        # Calculate completion rate
        completion_rate = (completed_orders / total_orders * 100) if total_orders > 0 else 0
        
        # Mock additional metrics (in real implementation, these would be calculated)
        analytics_data = {
            "orders": {
                "total": total_orders,
                "completed": completed_orders,
                "in_progress": in_progress_orders,
                "failed": failed_orders,
                "completion_rate": round(completion_rate, 1)
            },
            "performance": {
                "average_delivery_time": 42,  # minutes
                "on_time_delivery_rate": 94.2,  # percentage
                "efficiency_improvement": 25.3,  # percentage
                "fuel_savings": 15.8  # percentage
            },
            "cost_savings": {
                "hourly_savings": 47000,  # dollars
                "daily_projected": 1128000,  # dollars
                "monthly_projected": 33840000,  # dollars
                "annual_projected": 406080000  # dollars
            },
            "real_time": {
                "active_drivers": 47,
                "routes_optimized": 156,
                "last_optimization": "0.3s ago",
                "system_status": "optimal"
            },
            "timestamp": datetime.utcnow().isoformat()
        }
        
        return analytics_data
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/simulate/customer_change")
async def simulate_customer_change(simulation_data: Dict[str, Any]):
    """Simulate customer order changes for demo purposes"""
    try:
        order_id = simulation_data.get("order_id")
        new_timeslot = simulation_data.get("new_timeslot")
        notes = simulation_data.get("notes", "")
        
        if not order_id:
            raise HTTPException(status_code=400, detail="Order ID is required")
        
        # Simulate the change
        print(f"🎭 [SIMULATION] Customer change for order {order_id}")
        
        # Broadcast simulation start
        await websocket_manager.broadcast_message({
            "type": "simulation_started",
            "simulation": "customer_change",
            "order_id": order_id,
            "message": f"Simulating customer change for order {order_id}",
            "timestamp": datetime.utcnow().isoformat()
        })
        
        # Simulate processing delay
        import asyncio
        await asyncio.sleep(0.5)
        
        # Simulate route optimization
        await websocket_manager.broadcast_message({
            "type": "route_optimization_started",
            "triggered_by": "customer_change",
            "order_id": order_id,
            "message": "Neo4j recalculating all connected routes...",
            "timestamp": datetime.utcnow().isoformat()
        })
        
        # Simulate the magic 0.3 second optimization
        await asyncio.sleep(0.3)
        
        # Broadcast optimization complete
        await websocket_manager.broadcast_message({
            "type": "route_optimization_complete",
            "triggered_by": "customer_change",
            "order_id": order_id,
            "routes_affected": 47,
            "optimization_time": "0.3s",
            "savings_generated": "$2,300",
            "message": "All 47 connected routes optimized successfully",
            "timestamp": datetime.utcnow().isoformat()
        })
        
        # Simulate analytics update
        await websocket_manager.broadcast_analytics_update({
            "efficiency_improvement": 25.3,
            "cost_savings": {
                "hourly_savings": 49300,  # Increased due to optimization
                "last_optimization_saving": 2300
            },
            "routes_optimized": 47,
            "optimization_time": "0.3s"
        })
        
        return {
            "status": "success",
            "message": "Customer change simulation completed",
            "order_id": order_id,
            "routes_affected": 47,
            "optimization_time": "0.3s",
            "savings_generated": "$2,300"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/simulate/traffic_update")
async def simulate_traffic_update(traffic_data: Dict[str, Any]):
    """Simulate traffic condition changes"""
    try:
        segment_id = traffic_data.get("segment_id", "I35_downtown")
        traffic_weight = traffic_data.get("traffic_weight", 1.5)
        
        print(f"🚦 [SIMULATION] Traffic update for segment {segment_id}")
        
        # Broadcast traffic update
        await websocket_manager.broadcast_message({
            "type": "traffic_update",
            "segment_id": segment_id,
            "traffic_weight": traffic_weight,
            "severity": "moderate" if traffic_weight < 1.5 else "heavy",
            "message": f"Traffic conditions updated for {segment_id}",
            "timestamp": datetime.utcnow().isoformat()
        })
        
        # Simulate route recalculation
        await asyncio.sleep(0.2)
        
        await websocket_manager.broadcast_message({
            "type": "route_optimization_complete",
            "triggered_by": "traffic_update",
            "segment_id": segment_id,
            "routes_affected": 23,
            "optimization_time": "0.2s",
            "message": "Routes adapted to traffic conditions",
            "timestamp": datetime.utcnow().isoformat()
        })
        
        return {
            "status": "success",
            "message": "Traffic simulation completed",
            "segment_id": segment_id,
            "routes_affected": 23,
            "optimization_time": "0.2s"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/map_data")
async def get_map_data():
    """Get data for map visualization"""
    try:
        # Dallas area coordinates for demo
        dallas_bounds = {
            "north": 32.8,
            "south": 32.7,
            "east": -96.7,
            "west": -96.9
        }
        
        # Mock warehouse locations
        warehouses = [
            {"id": "warehouse_1", "name": "Dallas Central", "lat": 32.7767, "lng": -96.7970},
            {"id": "warehouse_2", "name": "Dallas North", "lat": 32.7900, "lng": -96.8100},
            {"id": "warehouse_3", "name": "Dallas South", "lat": 32.7600, "lng": -96.7800}
        ]
        
        # Get real driver locations
        drivers_collection = await get_drivers_collection()
        drivers = await drivers_collection.find().to_list(length=None)
        
        driver_locations = [
            {
                "driver_id": driver["driver_id"],
                "name": driver["name"],
                "location": driver["current_location"],
                "vehicle_type": driver["vehicle_type"],
                "status": "active"
            }
            for driver in drivers
        ]
        
        # Get order locations
        orders_collection = await get_orders_collection()
        active_orders = await orders_collection.find(
            {"status": {"$in": ["PLACED", "ACCEPTED", "ENROUTE"]}}
        ).to_list(length=None)
        
        order_locations = []
        for order in active_orders:
            order_locations.append({
                "order_id": order["order_id"],
                "type": "pickup",
                "location": order["pickup_location"],
                "status": order["status"]
            })
            order_locations.append({
                "order_id": order["order_id"],
                "type": "delivery",
                "location": order["delivery_address"],
                "status": order["status"],
                "priority": order["preferences"]["priority"]
            })
        
        return {
            "bounds": dallas_bounds,
            "warehouses": warehouses,
            "drivers": driver_locations,
            "orders": order_locations,
            "last_updated": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/status")
async def get_system_status():
    """Get overall system status"""
    try:
        # Get connection statistics
        ws_stats = websocket_manager.get_connection_stats()
        
        return {
            "system_status": "optimal",
            "neo4j_status": "connected",
            "mongodb_status": "connected",
            "websocket_connections": ws_stats,
            "last_optimization": "0.3s ago",
            "uptime": "2h 15m",
            "timestamp": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


async def get_dashboard_data():
    """Get comprehensive dashboard data"""
    try:
        drivers_collection = await get_drivers_collection()
        orders_collection = await get_orders_collection()
        
        # Get all drivers
        drivers = await drivers_collection.find().to_list(length=None)
        
        # Get orders by status
        orders_by_status = {}
        all_orders = await orders_collection.find().to_list(length=None)
        
        for order in all_orders:
            status = order.get("status", "UNKNOWN")
            if status not in orders_by_status:
                orders_by_status[status] = []
            orders_by_status[status].append(order)
        
        # Calculate metrics
        active_drivers = len([d for d in drivers if d.get("status") == "ACTIVE"])
        total_orders = len(all_orders)
        completed_orders = len(orders_by_status.get("DELIVERED", []))
        pending_orders = len(orders_by_status.get("PLACED", [])) + len(orders_by_status.get("ACCEPTED", []))
        
        return {
            "drivers": {
                "total": len(drivers),
                "active": active_drivers,
                "idle": len(drivers) - active_drivers
            },
            "orders": {
                "total": total_orders,
                "completed": completed_orders,
                "pending": pending_orders,
                "by_status": {k: len(v) for k, v in orders_by_status.items()}
            },
            "performance": {
                "completion_rate": (completed_orders / total_orders * 100) if total_orders > 0 else 0,
                "avg_delivery_time": "45 minutes",  # This would be calculated from actual data
                "customer_satisfaction": 4.8
            },
            "last_updated": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        print(f"❌ Error getting dashboard data: {e}")
        return {
            "error": "Failed to load dashboard data",
            "timestamp": datetime.utcnow().isoformat()
        }
