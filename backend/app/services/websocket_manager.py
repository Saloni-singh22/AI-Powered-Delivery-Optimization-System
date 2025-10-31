from fastapi import WebSocket, WebSocketDisconnect
from typing import List, Dict, Any, Set
import json
import asyncio
from datetime import datetime
import logging

logger = logging.getLogger(__name__)


class ModernWebSocketManager:
    """
    Modern WebSocket manager using FastAPI 2024/2025 best practices
    Supports real-time route optimization updates and multi-client types
    """
    
    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}  # connection_id -> websocket
        self.connection_metadata: Dict[str, Dict[str, Any]] = {}  # connection_id -> metadata
        self.client_groups: Dict[str, Set[str]] = {  # client_type -> set of connection_ids
            "dashboard": set(),
            "driver": set(),
            "dispatcher": set(),
            "customer": set()
        }
        self.message_queue: asyncio.Queue = asyncio.Queue()
        self.is_running = False
    
    async def start_message_processor(self):
        """Start the background message processor"""
        self.is_running = True
        asyncio.create_task(self._process_message_queue())
    
    async def stop_message_processor(self):
        """Stop the background message processor"""
        self.is_running = False
    
    async def connect(self, websocket: WebSocket, client_type: str = "dashboard", 
                     client_id: str = None, user_info: Dict[str, Any] = None):
        """Accept a WebSocket connection with modern connection handling"""
        await websocket.accept()
        
        # Generate unique connection ID
        connection_id = client_id or f"{client_type}_{datetime.utcnow().timestamp()}"
        
        # Store connection
        self.active_connections[connection_id] = websocket
        self.connection_metadata[connection_id] = {
            "client_type": client_type,
            "client_id": client_id,
            "user_info": user_info or {},
            "connected_at": datetime.utcnow(),
            "last_ping": datetime.utcnow(),
            "message_count": 0
        }
        
        # Add to client group
        if client_type in self.client_groups:
            self.client_groups[client_type].add(connection_id)
        
        # Send enhanced welcome message
        welcome_message = {
            "type": "connection_established",
            "connection_id": connection_id,
            "client_type": client_type,
            "server_time": datetime.utcnow().isoformat(),
            "capabilities": [
                "real_time_route_updates",
                "driver_location_tracking",
                "order_status_updates",
                "optimization_notifications"
            ],
            "websocket_version": "FastAPI_v2024"
        }
        
        await self.send_personal_message(welcome_message, connection_id)
        
        logger.info(f"✅ [WebSocket] New {client_type} connection: {connection_id}")
        
        # Broadcast connection event to dashboards
        await self.broadcast_to_group("dashboard", {
            "type": "client_connected",
            "client_type": client_type,
            "connection_id": connection_id,
            "timestamp": datetime.utcnow().isoformat()
        })
        
        return connection_id
    
    async def disconnect(self, connection_id: str, reason: str = "client_disconnect"):
        """Remove a WebSocket connection with proper cleanup"""
        if connection_id not in self.active_connections:
            return
        
        # Get connection metadata
        metadata = self.connection_metadata.get(connection_id, {})
        client_type = metadata.get("client_type", "unknown")
        
        # Remove from all data structures
        del self.active_connections[connection_id]
        del self.connection_metadata[connection_id]
        
        # Remove from client groups
        for group_connections in self.client_groups.values():
            group_connections.discard(connection_id)
        
        logger.info(f"❌ [WebSocket] {client_type} disconnected: {connection_id} (Reason: {reason})")
        
        # Broadcast disconnection event
        await self.broadcast_to_group("dashboard", {
            "type": "client_disconnected",
            "client_type": client_type,
            "connection_id": connection_id,
            "reason": reason,
            "timestamp": datetime.utcnow().isoformat()
        })
    
    async def send_personal_message(self, message: Dict[str, Any], connection_id: str):
        """Send message to specific client with error handling"""
        if connection_id not in self.active_connections:
            logger.warning(f"Connection {connection_id} not found for personal message")
            return False
        
        websocket = self.active_connections[connection_id]
        
        try:
            # Add message metadata
            enhanced_message = {
                **message,
                "message_id": f"msg_{datetime.utcnow().timestamp()}",
                "target_connection": connection_id,
                "sent_at": datetime.utcnow().isoformat()
            }
            
            await websocket.send_text(json.dumps(enhanced_message))
            
            # Update connection metadata
            if connection_id in self.connection_metadata:
                self.connection_metadata[connection_id]["message_count"] += 1
                self.connection_metadata[connection_id]["last_ping"] = datetime.utcnow()
            
            return True
            
        except Exception as e:
            logger.error(f"❌ [WebSocket] Error sending personal message to {connection_id}: {e}")
            await self.disconnect(connection_id, "send_error")
            return False
    
    async def broadcast_to_group(self, client_type: str, message: Dict[str, Any]):
        """Broadcast message to all clients of a specific type"""
        if client_type not in self.client_groups:
            logger.warning(f"Unknown client group: {client_type}")
            return
        
        connection_ids = self.client_groups[client_type].copy()
        
        if not connection_ids:
            logger.debug(f"No active connections for group: {client_type}")
            return
        
        # Add broadcast metadata
        broadcast_message = {
            **message,
            "broadcast_id": f"broadcast_{datetime.utcnow().timestamp()}",
            "target_group": client_type,
            "recipient_count": len(connection_ids),
            "broadcast_at": datetime.utcnow().isoformat()
        }
        
        # Send to all connections in group
        successful_sends = 0
        failed_connections = []
        
        for connection_id in connection_ids:
            success = await self.send_personal_message(broadcast_message, connection_id)
            if success:
                successful_sends += 1
            else:
                failed_connections.append(connection_id)
        
        logger.info(f"📡 [WebSocket] Broadcast to {client_type}: {successful_sends}/{len(connection_ids)} successful")
        
        if failed_connections:
            logger.warning(f"Failed to send to connections: {failed_connections}")
    
    async def broadcast_to_all(self, message: Dict[str, Any]):
        """Broadcast message to all connected clients"""
        if not self.active_connections:
            logger.debug("No active connections for broadcast")
            return
        
        # Add global broadcast metadata
        global_message = {
            **message,
            "broadcast_id": f"global_{datetime.utcnow().timestamp()}",
            "target_group": "all",
            "recipient_count": len(self.active_connections),
            "broadcast_at": datetime.utcnow().isoformat()
        }
        
        successful_sends = 0
        
        for connection_id in list(self.active_connections.keys()):
            success = await self.send_personal_message(global_message, connection_id)
            if success:
                successful_sends += 1
        
        logger.info(f"📡 [WebSocket] Global broadcast: {successful_sends}/{len(self.active_connections)} successful")
    
    async def send_route_optimization_update(self, optimization_result: Dict[str, Any]):
        """Send specialized route optimization updates"""
        update_message = {
            "type": "route_optimization_update",
            "optimization_data": optimization_result,
            "priority": "high",
            "requires_acknowledgment": True
        }
        
        # Send to dashboards and dispatchers
        await self.broadcast_to_group("dashboard", update_message)
        await self.broadcast_to_group("dispatcher", update_message)
        
        # Send simplified version to drivers (only their route)
        for driver_id in optimization_result.get("optimized_routes", {}):
            driver_specific_message = {
                "type": "driver_route_update",
                "driver_id": driver_id,
                "route_data": optimization_result["optimized_routes"][driver_id],
                "priority": "high"
            }
            
            # Find driver connections
            driver_connections = [
                conn_id for conn_id in self.client_groups["driver"]
                if self.connection_metadata.get(conn_id, {}).get("client_id") == driver_id
            ]
            
            for conn_id in driver_connections:
                await self.send_personal_message(driver_specific_message, conn_id)
    
    async def send_driver_location_update(self, driver_id: str, location_data: Dict[str, Any]):
        """Send driver location updates"""
        location_message = {
            "type": "driver_location_update",
            "driver_id": driver_id,
            "location": location_data,
            "timestamp": datetime.utcnow().isoformat()
        }
        
        # Send to dashboards and dispatchers
        await self.broadcast_to_group("dashboard", location_message)
        await self.broadcast_to_group("dispatcher", location_message)
    
    async def send_order_status_update(self, order_id: str, status_data: Dict[str, Any]):
        """Send order status updates"""
        status_message = {
            "type": "order_status_update",
            "order_id": order_id,
            "status_data": status_data,
            "timestamp": datetime.utcnow().isoformat()
        }
        
        # Broadcast to all client types
        await self.broadcast_to_all(status_message)
    
    async def _process_message_queue(self):
        """Background task to process queued messages"""
        while self.is_running:
            try:
                # Process queued messages if needed
                await asyncio.sleep(0.1)  # Small delay to prevent busy waiting
            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.error(f"Error in message processor: {e}")
    
    def get_connection_stats(self) -> Dict[str, Any]:
        """Get current connection statistics"""
        stats = {
            "total_connections": len(self.active_connections),
            "by_client_type": {
                client_type: len(connections) 
                for client_type, connections in self.client_groups.items()
            },
            "uptime_info": {
                conn_id: {
                    "client_type": metadata.get("client_type"),
                    "connected_duration_seconds": (
                        datetime.utcnow() - metadata.get("connected_at", datetime.utcnow())
                    ).total_seconds(),
                    "message_count": metadata.get("message_count", 0)
                }
                for conn_id, metadata in self.connection_metadata.items()
            }
        }
        
        return stats
    
    async def ping_all_connections(self):
        """Send ping to all connections to check health"""
        ping_message = {
            "type": "ping",
            "timestamp": datetime.utcnow().isoformat(),
            "server_status": "healthy"
        }
        
        await self.broadcast_to_all(ping_message)


# Global WebSocket manager instance
websocket_manager = ModernWebSocketManager()


# Legacy compatibility
class WebSocketManager(ModernWebSocketManager):
    """Legacy wrapper for backward compatibility"""
    
    async def broadcast_message(self, message: Dict[str, Any], client_type: str = None):
        """Legacy method - redirects to new broadcast methods"""
        if client_type:
            await self.broadcast_to_group(client_type, message)
        else:
            await self.broadcast_to_all(message)
            return
        
        # Filter connections by client type if specified
        target_connections = []
        if client_type:
            target_connections = [
                ws for ws in self.active_connections 
                if self.connection_info.get(ws, {}).get("client_type") == client_type
            ]
        else:
            target_connections = self.active_connections.copy()
        
        # Send to all target connections
        disconnected_connections = []
        for connection in target_connections:
            try:
                await connection.send_text(json.dumps(message))
            except Exception as e:
                print(f"❌ [WebSocket] Error broadcasting to client: {e}")
                disconnected_connections.append(connection)
        
        # Clean up disconnected connections
        for connection in disconnected_connections:
            self.disconnect(connection)
    
    async def broadcast_route_update(self, route_data: Dict[str, Any]):
        """Broadcast route optimization updates"""
        message = {
            "type": "route_update",
            "data": route_data,
            "timestamp": datetime.utcnow().isoformat()
        }
        await self.broadcast_message(message, "dashboard")
    
    async def broadcast_driver_update(self, driver_id: str, location: Dict[str, float], status: str):
        """Broadcast driver location/status updates"""
        message = {
            "type": "driver_update",
            "driver_id": driver_id,
            "location": location,
            "status": status,
            "timestamp": datetime.utcnow().isoformat()
        }
        await self.broadcast_message(message)
    
    async def broadcast_order_update(self, order_id: str, status: str, eta: str = None):
        """Broadcast order status updates"""
        message = {
            "type": "order_update",
            "order_id": order_id,
            "status": status,
            "timestamp": datetime.utcnow().isoformat()
        }
        if eta:
            message["eta"] = eta
        
        await self.broadcast_message(message)
    
    async def broadcast_analytics_update(self, analytics_data: Dict[str, Any]):
        """Broadcast analytics/KPI updates"""
        message = {
            "type": "analytics_update",
            "data": analytics_data,
            "timestamp": datetime.utcnow().isoformat()
        }
        await self.broadcast_message(message, "dashboard")
    
    async def handle_client_message(self, websocket: WebSocket, message: Dict[str, Any]):
        """Handle incoming messages from clients"""
        try:
            message_type = message.get("type")
            
            if message_type == "ping":
                # Update last ping time
                if websocket in self.connection_info:
                    self.connection_info[websocket]["last_ping"] = datetime.utcnow()
                
                # Send pong response
                await self.send_personal_message({
                    "type": "pong",
                    "timestamp": datetime.utcnow().isoformat()
                }, websocket)
            
            elif message_type == "driver_location_update":
                # Handle driver location updates
                driver_id = message.get("driver_id")
                location = message.get("location")
                
                if driver_id and location:
                    await self.broadcast_driver_update(driver_id, location, "moving")
            
            elif message_type == "request_route_update":
                # Handle requests for route updates
                await self.send_personal_message({
                    "type": "route_update_requested",
                    "message": "Route update requested",
                    "timestamp": datetime.utcnow().isoformat()
                }, websocket)
            
            else:
                print(f"⚠️ [WebSocket] Unknown message type: {message_type}")
                
        except Exception as e:
            print(f"❌ [WebSocket] Error handling client message: {e}")
    
    def get_connection_stats(self) -> Dict[str, Any]:
        """Get connection statistics"""
        stats = {
            "total_connections": len(self.active_connections),
            "connections_by_type": {},
            "uptime_info": []
        }
        
        for ws, info in self.connection_info.items():
            client_type = info.get("client_type", "unknown")
            stats["connections_by_type"][client_type] = stats["connections_by_type"].get(client_type, 0) + 1
            
            uptime = (datetime.utcnow() - info.get("connected_at", datetime.utcnow())).total_seconds()
            stats["uptime_info"].append({
                "client_type": client_type,
                "uptime_seconds": uptime,
                "last_ping": info.get("last_ping", datetime.utcnow()).isoformat()
            })
        
        return stats
    
    async def cleanup_stale_connections(self):
        """Clean up stale connections (heartbeat mechanism)"""
        current_time = datetime.utcnow()
        stale_connections = []
        
        for ws, info in self.connection_info.items():
            last_ping = info.get("last_ping", current_time)
            if (current_time - last_ping).total_seconds() > 60:  # 60 second timeout
                stale_connections.append(ws)
        
        for ws in stale_connections:
            self.disconnect(ws)
        
        if stale_connections:
            print(f"🧹 [WebSocket] Cleaned up {len(stale_connections)} stale connections")


# Global WebSocket manager instance
websocket_manager = WebSocketManager()


async def start_heartbeat_task():
    """Start background task for connection cleanup"""
    while True:
        await asyncio.sleep(30)  # Check every 30 seconds
        await websocket_manager.cleanup_stale_connections()
