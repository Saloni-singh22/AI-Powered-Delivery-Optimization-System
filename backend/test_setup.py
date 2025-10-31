#!/usr/bin/env python3
"""
Test script to verify the backend setup
"""

import sys
import asyncio
from pathlib import Path

# Add the backend directory to Python path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

async def test_imports():
    """Test that all modules can be imported"""
    try:
        print("🧪 Testing imports...")
        
        # Test core modules
        from app.core.config import settings
        print("✅ Core config imported")
        
        from app.models.order import Order, OrderCreate
        print("✅ Order models imported")
        
        from app.models.driver import Driver, DriverCreate
        print("✅ Driver models imported")
        
        from app.services.websocket_manager import websocket_manager
        print("✅ WebSocket manager imported")
        
        from app.services.external_apis import google_maps, weather_service
        print("✅ External APIs imported")
        
        print("\n✅ All imports successful!")
        return True
        
    except Exception as e:
        print(f"❌ Import failed: {e}")
        return False

async def test_basic_functionality():
    """Test basic functionality"""
    try:
        print("\n🔧 Testing basic functionality...")
        
        # Test configuration
        from app.core.config import settings
        print(f"✅ App name: {settings.app_name}")
        print(f"✅ App version: {settings.app_version}")
        
        # Test model creation
        from app.models.base import Location, Priority
        from app.models.order import OrderCreate
        from app.models.driver import DriverCreate
        
        test_location = Location(
            lat=32.7767,
            lng=-96.7970,
            address="Dallas, TX"
        )
        print("✅ Location model created")
        
        # Test WebSocket manager
        from app.services.websocket_manager import websocket_manager
        stats = websocket_manager.get_connection_stats()
        print(f"✅ WebSocket stats: {stats['total_connections']} connections")
        
        print("\n✅ Basic functionality tests passed!")
        return True
        
    except Exception as e:
        print(f"❌ Functionality test failed: {e}")
        return False

async def main():
    """Main test function"""
    print("🚀 Last Mile Delivery Optimization Backend - Test Suite")
    print("=" * 60)
    
    # Test imports
    if not await test_imports():
        return False
    
    # Test basic functionality
    if not await test_basic_functionality():
        return False
    
    print("\n🎉 All tests passed! Backend is ready for demo.")
    print("\n💡 Next steps:")
    print("   1. Run 'python start.py' to start the server")
    print("   2. Visit http://localhost:8000/docs for API documentation")
    print("   3. Create sample data with: POST /api/v1/demo/create_sample_data")
    print("   4. Test the magic moment with customer order updates!")
    
    return True

if __name__ == "__main__":
    success = asyncio.run(main())
    sys.exit(0 if success else 1)
