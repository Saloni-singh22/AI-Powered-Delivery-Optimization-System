#!/usr/bin/env python3
"""
Startup script for the Last Mile Delivery Optimization Backend
"""

import os
import sys
import asyncio
from pathlib import Path

# Add the backend directory to Python path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

def check_requirements():
    """Check if all required packages are installed"""
    required_packages = [
        'fastapi', 'uvicorn', 'pymongo', 'motor', 'neo4j', 
        'httpx', 'websockets', 'python-dotenv', 'pydantic'
    ]
    
    missing_packages = []
    for package in required_packages:
        try:
            __import__(package.replace('-', '_'))
        except ImportError:
            missing_packages.append(package)
    
    if missing_packages:
        print("❌ Missing required packages:")
        for package in missing_packages:
            print(f"   - {package}")
        print("\n💡 Install missing packages with:")
        print("   pip install " + " ".join(missing_packages))
        return False
    
    return True

def check_environment():
    """Check if environment variables are set"""
    env_file = backend_dir / '.env'
    if not env_file.exists():
        print("⚠️  .env file not found, creating from .env.example...")
        
        example_file = backend_dir / '.env.example'
        if example_file.exists():
            # Copy example to .env
            with open(example_file, 'r') as f:
                content = f.read()
            with open(env_file, 'w') as f:
                f.write(content)
            print("✅ .env file created from .env.example")
        else:
            print("❌ .env.example file not found")
            return False
    
    return True

def print_startup_banner():
    """Print startup banner"""
    print("""
🚀 Last Mile Delivery Optimization Backend
==========================================
  
🎯 For Walmart Sparkathon 2025
🧠 AI-Powered Micro-Adaptive Routing
📊 Real-time Dashboard & Analytics
🔄 Neo4j Graph-Based Optimization

""")

def print_endpoints():
    """Print available endpoints"""
    print("📡 Available Endpoints:")
    print("   • http://localhost:8000/          - API Health Check")
    print("   • http://localhost:8000/docs      - Interactive API Documentation")
    print("   • http://localhost:8000/redoc     - Alternative API Documentation")
    print("   • ws://localhost:8000/api/v1/dashboard/ws - WebSocket for Real-time Updates")
    print()
    print("🔧 Main API Routes:")
    print("   • POST /api/v1/orders/            - Create Order")
    print("   • PUT  /api/v1/orders/{id}        - Update Order (Triggers Optimization)")
    print("   • GET  /api/v1/dashboard/routes   - Get All Routes")
    print("   • GET  /api/v1/dashboard/analytics - Get Real-time Analytics")
    print("   • POST /api/v1/demo/create_sample_data - Create Demo Data")
    print()

def main():
    """Main startup function"""
    print_startup_banner()
    
    print("🔍 Checking system requirements...")
    
    if not check_requirements():
        print("\n❌ System requirements not met. Please install missing packages.")
        return False
    
    if not check_environment():
        print("\n❌ Environment setup failed.")
        return False
    
    print("✅ System requirements met!")
    print_endpoints()
    
    print("🚀 Starting FastAPI server...")
    print("   Press Ctrl+C to stop the server")
    print("=" * 50)
    
    # Import and run the application
    try:
        import uvicorn
        uvicorn.run(
            "app.main:app",
            host="0.0.0.0",
            port=8000,
            reload=True,
            log_level="info"
        )
    except KeyboardInterrupt:
        print("\n\n🛑 Server stopped by user")
        return True
    except Exception as e:
        print(f"\n❌ Error starting server: {e}")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
