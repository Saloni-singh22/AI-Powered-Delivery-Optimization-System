from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import MongoClient
from app.core.config import settings
import asyncio


class MongoDB:
    client: AsyncIOMotorClient = None
    database = None


mongodb = MongoDB()


async def connect_to_mongo():
    """Create database connection"""
    mongodb.client = AsyncIOMotorClient(settings.mongodb_url)
    mongodb.database = mongodb.client[settings.mongodb_db_name]
    
    # Test connection
    try:
        await mongodb.client.admin.command('ping')
        print("✅ Connected to MongoDB successfully!")
    except Exception as e:
        print(f"❌ Failed to connect to MongoDB: {e}")
        raise


async def close_mongo_connection():
    """Close database connection"""
    if mongodb.client:
        mongodb.client.close()
        print("✅ MongoDB connection closed")


def get_database():
    """Get database instance"""
    return mongodb.database


# Collections
async def get_orders_collection():
    return mongodb.database.orders


async def get_customers_collection():
    return mongodb.database.customers


async def get_drivers_collection():
    return mongodb.database.drivers


async def get_warehouses_collection():
    return mongodb.database.warehouses


async def get_events_collection():
    return mongodb.database.events


async def get_analytics_collection():
    return mongodb.database.analytics
