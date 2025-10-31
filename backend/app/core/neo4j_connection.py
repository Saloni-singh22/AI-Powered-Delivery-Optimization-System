from neo4j import GraphDatabase, RoutingControl
from neo4j.exceptions import DriverError, Neo4jError
from app.core.config import settings
import asyncio
from typing import Dict, Any, List, Optional
import logging

logger = logging.getLogger(__name__)


class Neo4jConnection:
    """
    Modern Neo4j connection using driver version 5.28
    Uses execute_query method for better performance and error handling
    """
    def __init__(self):
        self.driver = None
        self.database_name = settings.neo4j_database or "neo4j"
        
    async def connect(self):
        """Connect to Neo4j database with latest best practices"""
        try:
            self.driver = GraphDatabase.driver(
                settings.neo4j_uri,
                auth=(settings.neo4j_username, settings.neo4j_password),
                # Modern connection configuration
                max_connection_lifetime=3600,  # 1 hour
                max_connection_pool_size=50,
                connection_acquisition_timeout=60,
                trust="TRUST_ALL_CERTIFICATES"  # For development
            )
            
            # Test connection using modern verify_connectivity method
            self.driver.verify_connectivity()
            
            # Create constraints and indexes for optimal performance
            await self._create_constraints_and_indexes()
            
            logger.info("✅ Connected to Neo4j successfully!")
            
        except (DriverError, Neo4jError) as e:
            logger.error(f"❌ Neo4j driver error: {e}")
            raise
        except Exception as e:
            logger.error(f"❌ Failed to connect to Neo4j: {e}")
            raise
    
    async def close(self):
        """Close Neo4j connection"""
        if self.driver:
            self.driver.close()
            logger.info("✅ Neo4j connection closed")
    
    def execute_query(self, query: str, parameters: Dict[str, Any] = None, 
                     routing: RoutingControl = RoutingControl.WRITE) -> tuple:
        """
        Execute a Cypher query using the modern execute_query method
        Returns (records, summary, keys)
        """
        if not self.driver:
            raise Exception("Neo4j driver not initialized")
        
        try:
            records, summary, keys = self.driver.execute_query(
                query,
                parameters or {},
                database_=self.database_name,
                routing_=routing
            )
            return records, summary, keys
        except (DriverError, Neo4jError) as e:
            logger.error(f"Query execution error: {e}")
            raise
    
    def execute_read_query(self, query: str, parameters: Dict[str, Any] = None) -> List[Dict]:
        """Execute a read-only Cypher query"""
        records, _, _ = self.execute_query(query, parameters, RoutingControl.READ)
        return [record.data() for record in records]
    
    def execute_write_query(self, query: str, parameters: Dict[str, Any] = None) -> List[Dict]:
        """Execute a write Cypher query"""
        records, _, _ = self.execute_query(query, parameters, RoutingControl.WRITE)
        return [record.data() for record in records]
    
    def execute_batch_write(self, queries: List[tuple]) -> List[Dict]:
        """
        Execute multiple write queries in a single transaction
        queries: List of (query_string, parameters) tuples
        """
        if not self.driver:
            raise Exception("Neo4j driver not initialized")
        
        def batch_transaction(tx):
            results = []
            for query, params in queries:
                result = tx.run(query, params or {})
                results.extend([record.data() for record in result])
            return results
        
        with self.driver.session(database=self.database_name) as session:
            return session.execute_write(batch_transaction)
    
    async def _create_constraints_and_indexes(self):
        """Create constraints and indexes for optimal routing performance"""
        constraints_and_indexes = [
            # Unique constraints
            "CREATE CONSTRAINT order_id_unique IF NOT EXISTS FOR (o:Order) REQUIRE o.order_id IS UNIQUE",
            "CREATE CONSTRAINT driver_id_unique IF NOT EXISTS FOR (d:Driver) REQUIRE d.driver_id IS UNIQUE",
            "CREATE CONSTRAINT customer_id_unique IF NOT EXISTS FOR (c:Customer) REQUIRE c.customer_id IS UNIQUE",
            "CREATE CONSTRAINT warehouse_id_unique IF NOT EXISTS FOR (w:Warehouse) REQUIRE w.warehouse_id IS UNIQUE",
            "CREATE CONSTRAINT delivery_point_id_unique IF NOT EXISTS FOR (dp:DeliveryPoint) REQUIRE dp.point_id IS UNIQUE",
            
            # Indexes for performance
            "CREATE INDEX order_status_idx IF NOT EXISTS FOR (o:Order) ON (o.status)",
            "CREATE INDEX order_priority_idx IF NOT EXISTS FOR (o:Order) ON (o.priority)",
            "CREATE INDEX order_timeslot_idx IF NOT EXISTS FOR (o:Order) ON (o.timeslot)",
            "CREATE INDEX driver_status_idx IF NOT EXISTS FOR (d:Driver) ON (d.status)",
            "CREATE INDEX delivery_point_location_idx IF NOT EXISTS FOR (dp:DeliveryPoint) ON (dp.lat, dp.lng)",
            
            # Spatial index for location-based queries
            "CREATE POINT INDEX delivery_point_spatial_idx IF NOT EXISTS FOR (dp:DeliveryPoint) ON (dp.location)",
        ]
        
        for constraint_query in constraints_and_indexes:
            try:
                self.execute_write_query(constraint_query)
            except Exception as e:
                # Constraints might already exist, which is fine
                logger.debug(f"Constraint/Index creation info: {e}")
    
    def create_sample_graph_data(self):
        """Create sample graph data for demo purposes"""
        try:
            # Create sample warehouses
            warehouse_query = """
            MERGE (w1:Warehouse {warehouse_id: 'WH001', name: 'Dallas Central Warehouse', 
                                 lat: 32.7767, lng: -96.7970})
            MERGE (w2:Warehouse {warehouse_id: 'WH002', name: 'Plano Distribution Center', 
                                 lat: 33.0198, lng: -96.6989})
            """
            
            # Create sample delivery points
            delivery_points_query = """
            MERGE (dp1:DeliveryPoint {point_id: 'DP001', address: '123 Main St, Dallas, TX', 
                                      lat: 32.7831, lng: -96.8067})
            MERGE (dp2:DeliveryPoint {point_id: 'DP002', address: '456 Oak Ave, Plano, TX', 
                                      lat: 33.0137, lng: -96.6925})
            MERGE (dp3:DeliveryPoint {point_id: 'DP003', address: '789 Elm St, Irving, TX', 
                                      lat: 32.8140, lng: -96.9489})
            """
            
            # Create sample drivers
            drivers_query = """
            MERGE (d1:Driver {driver_id: 'DRV001', name: 'John Smith', status: 'AVAILABLE', 
                              vehicle_type: 'VAN', capacity: 15, current_lat: 32.7767, current_lng: -96.7970})
            MERGE (d2:Driver {driver_id: 'DRV002', name: 'Jane Doe', status: 'BUSY', 
                              vehicle_type: 'TRUCK', capacity: 25, current_lat: 33.0198, current_lng: -96.6989})
            """
            
            # Create sample customers
            customers_query = """
            MERGE (c1:Customer {customer_id: 'CUST001', name: 'Alice Johnson', 
                               phone: '+1234567890', tier: 'PREMIUM'})
            MERGE (c2:Customer {customer_id: 'CUST002', name: 'Bob Wilson', 
                               phone: '+1234567891', tier: 'STANDARD'})
            """
            
            # Create sample orders
            orders_query = """
            MERGE (o1:Order {order_id: 'ORD001', status: 'PENDING', priority: 'HIGH', 
                             timeslot: '14:00-16:00', value: 150.00, special_delivery: false})
            MERGE (o2:Order {order_id: 'ORD002', status: 'ASSIGNED', priority: 'MEDIUM', 
                             timeslot: '10:00-12:00', value: 75.50, special_delivery: false})
            """
            
            # Create relationships
            relationships_query = """
            MATCH (o1:Order {order_id: 'ORD001'}), (c1:Customer {customer_id: 'CUST001'}), 
                  (dp1:DeliveryPoint {point_id: 'DP001'})
            MERGE (o1)-[:ORDERED_BY]->(c1)
            MERGE (o1)-[:DELIVER_TO]->(dp1)
            
            MATCH (o2:Order {order_id: 'ORD002'}), (c2:Customer {customer_id: 'CUST002'}), 
                  (dp2:DeliveryPoint {point_id: 'DP002'}), (d1:Driver {driver_id: 'DRV001'})
            MERGE (o2)-[:ORDERED_BY]->(c2)
            MERGE (o2)-[:DELIVER_TO]->(dp2)
            MERGE (o2)-[:ASSIGNED_TO]->(d1)
            """
            
            # Execute all queries
            queries = [
                warehouse_query, delivery_points_query, drivers_query, 
                customers_query, orders_query, relationships_query
            ]
            
            for query in queries:
                self.execute_write_query(query)
            
            logger.info("✅ Sample graph data created successfully!")
            
        except Exception as e:
            logger.error(f"Error creating sample data: {e}")
    
    def health_check(self) -> Dict[str, Any]:
        """Check database health and return statistics"""
        try:
            # Get node counts
            node_counts_query = """
            MATCH (n) 
            RETURN labels(n) as labels, count(*) as count
            """
            
            # Get relationship counts
            rel_counts_query = """
            MATCH ()-[r]->() 
            RETURN type(r) as type, count(*) as count
            """
            
            node_counts = self.execute_read_query(node_counts_query)
            rel_counts = self.execute_read_query(rel_counts_query)
            
            return {
                "status": "healthy",
                "node_counts": node_counts,
                "relationship_counts": rel_counts,
                "database": self.database_name
            }
            
        except Exception as e:
            logger.error(f"Health check failed: {e}")
            return {"status": "unhealthy", "error": str(e)}


# Global Neo4j instance
neo4j_conn = Neo4jConnection()


async def connect_to_neo4j():
    """Initialize Neo4j connection"""
    await neo4j_conn.connect()


async def close_neo4j_connection():
    """Close Neo4j connection"""
    await neo4j_conn.close()


def get_neo4j_connection():
    """Get Neo4j connection instance"""
    return neo4j_conn
