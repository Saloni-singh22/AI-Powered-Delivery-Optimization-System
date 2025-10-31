from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks
from typing import List, Optional
from datetime import datetime
import uuid

from app.models.order import Order, OrderCreate, OrderUpdate, OrderResponse
from app.core.database import get_orders_collection
from app.services.route_optimization import route_optimizer
from app.services.websocket_manager import websocket_manager
from app.services.external_apis import notification_service


router = APIRouter(prefix="/orders", tags=["orders"])


@router.post("/", response_model=OrderResponse)
async def create_order(order_data: OrderCreate, background_tasks: BackgroundTasks):
    """Create a new order"""
    try:
        orders_collection = await get_orders_collection()
        
        # Generate unique order ID
        order_id = f"order_{uuid.uuid4().hex[:8]}"
        
        # Create order object
        order = Order(
            order_id=order_id,
            customer_id=order_data.customer_id,
            pickup_location=order_data.pickup_location,
            delivery_address=order_data.delivery_address,
            preferences=order_data.preferences,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        
        # Insert into database
        result = await orders_collection.insert_one(order.dict(by_alias=True))
        
        if result.inserted_id:
            # Trigger route optimization in background
            background_tasks.add_task(trigger_route_optimization, order_id)
            
            # Send notifications
            background_tasks.add_task(send_order_notifications, order, "created")
            
            return OrderResponse(**order.dict())
        
        raise HTTPException(status_code=500, detail="Failed to create order")
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{order_id}", response_model=OrderResponse)
async def get_order(order_id: str):
    """Get order by ID"""
    try:
        orders_collection = await get_orders_collection()
        order = await orders_collection.find_one({"order_id": order_id})
        
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        
        return OrderResponse(**order)
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{order_id}", response_model=OrderResponse)
async def update_order(order_id: str, order_update: OrderUpdate, background_tasks: BackgroundTasks):
    """Update order details - triggers route reoptimization"""
    try:
        orders_collection = await get_orders_collection()
        
        # Find existing order
        existing_order = await orders_collection.find_one({"order_id": order_id})
        if not existing_order:
            raise HTTPException(status_code=404, detail="Order not found")
        
        # Prepare update data
        update_data = {}
        if order_update.preferences:
            update_data["preferences"] = order_update.preferences.dict()
        if order_update.delivery_address:
            update_data["delivery_address"] = order_update.delivery_address.dict()
        
        update_data["updated_at"] = datetime.utcnow()
        
        # Update in database
        result = await orders_collection.update_one(
            {"order_id": order_id},
            {"$set": update_data}
        )
        
        if result.modified_count > 0:
            # Get updated order
            updated_order = await orders_collection.find_one({"order_id": order_id})
            
            # Trigger route optimization (this is the magic moment!)
            background_tasks.add_task(trigger_route_optimization, order_id)
            
            # Send notifications
            background_tasks.add_task(send_order_notifications, Order(**updated_order), "updated")
            
            return OrderResponse(**updated_order)
        
        raise HTTPException(status_code=500, detail="Failed to update order")
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/", response_model=List[OrderResponse])
async def get_orders(
    status: Optional[str] = None,
    customer_id: Optional[str] = None,
    limit: int = 100
):
    """Get all orders with optional filtering"""
    try:
        orders_collection = await get_orders_collection()
        
        # Build query
        query = {}
        if status:
            query["status"] = status
        if customer_id:
            query["customer_id"] = customer_id
        
        # Execute query
        cursor = orders_collection.find(query).limit(limit).sort("created_at", -1)
        orders = await cursor.to_list(length=limit)
        
        return [OrderResponse(**order) for order in orders]
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{order_id}")
async def cancel_order(order_id: str, background_tasks: BackgroundTasks):
    """Cancel an order"""
    try:
        orders_collection = await get_orders_collection()
        
        # Update order status to cancelled
        result = await orders_collection.update_one(
            {"order_id": order_id},
            {"$set": {"status": "CANCELLED", "updated_at": datetime.utcnow()}}
        )
        
        if result.modified_count > 0:
            # Trigger route optimization
            background_tasks.add_task(trigger_route_optimization, order_id)
            
            return {"message": "Order cancelled successfully"}
        
        raise HTTPException(status_code=404, detail="Order not found")
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Background tasks
async def trigger_route_optimization(order_id: str):
    """Trigger route optimization when order changes"""
    try:
        # Get all active orders and available drivers
        orders_collection = await get_orders_collection()
        active_orders = await orders_collection.find(
            {"status": {"$in": ["PLACED", "ACCEPTED", "ENROUTE"]}}
        ).to_list(length=None)
        
        # For demo purposes, simulate optimization
        print(f"🧠 [ROUTE OPTIMIZATION] Triggered by order {order_id}")
        print(f"📊 Processing {len(active_orders)} active orders...")
        
        # Simulate the "magic moment" - 0.3 second optimization
        import asyncio
        await asyncio.sleep(0.3)
        
        # Broadcast optimization results via WebSocket
        await websocket_manager.broadcast_message({
            "type": "route_optimization_complete",
            "order_id": order_id,
            "message": f"Routes optimized for {len(active_orders)} orders",
            "timestamp": datetime.utcnow().isoformat(),
            "affected_orders": len(active_orders)
        })
        
        print(f"✅ [ROUTE OPTIMIZATION] Completed in 0.3s - {len(active_orders)} routes updated")
        
    except Exception as e:
        print(f"❌ [ROUTE OPTIMIZATION] Error: {e}")


async def send_order_notifications(order: Order, action: str):
    """Send notifications when order is created/updated"""
    try:
        # Send to customer
        message = f"Your order {order.order_id} has been {action}"
        
        # Mock notification - in real implementation, get customer contact info
        await notification_service.send_sms("+1234567890", message)
        
        # Broadcast to dashboard
        await websocket_manager.broadcast_message({
            "type": "order_notification",
            "order_id": order.order_id,
            "action": action,
            "message": message,
            "timestamp": datetime.utcnow().isoformat()
        })
        
    except Exception as e:
        print(f"❌ [NOTIFICATION] Error: {e}")
