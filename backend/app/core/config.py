from pydantic_settings import BaseSettings
from typing import List
import os


class Settings(BaseSettings):
    # App settings
    app_name: str = "Last Mile Delivery Optimization"
    app_version: str = "1.0.0"
    debug: bool = True
    secret_key: str = "your-secret-key-here"
    
    # Database settings
    mongodb_url: str = "mongodb://localhost:27017"
    mongodb_db_name: str = "delivery_optimization"
    
    # Neo4j settings
    neo4j_uri: str = "bolt://localhost:7687"
    neo4j_username: str = "neo4j"
    neo4j_password: str = "password"
    
    # External API keys
    google_maps_api_key: str = ""
    openweather_api_key: str = ""
    
    # Notification services
    twilio_account_sid: str = ""
    twilio_auth_token: str = ""
    sendgrid_api_key: str = ""
    
    # CORS settings
    allowed_origins: List[str] = ["http://localhost:3000", "http://localhost:3001"]
    
    # WebSocket settings
    websocket_host: str = "localhost"
    websocket_port: int = 8000
    
    class Config:
        env_file = ".env"
        case_sensitive = False


# Create global settings instance
settings = Settings()
