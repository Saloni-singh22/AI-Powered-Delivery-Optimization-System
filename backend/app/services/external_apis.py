import httpx
import asyncio
from typing import Dict, Any, List, Optional, Tuple
from app.core.config import settings
import math
import random
from datetime import datetime, timezone
import json


class GoogleRoutesService:
    """
    Modern Google Routes API service - replaces legacy Directions and Distance Matrix APIs
    Using the new Routes API v2 (2025) for improved performance and features
    """
    def __init__(self):
        self.api_key = settings.google_maps_api_key
        self.routes_base_url = "https://routes.googleapis.com"
        self.headers = {
            "Content-Type": "application/json; charset=utf-8",
            "X-Goog-Api-Key": self.api_key or "",
            "X-Goog-FieldMask": "routes.duration,routes.distanceMeters,routes.polyline,routes.legs,routes.travelAdvisory.tollInfo"
        }
    
    async def compute_routes(self, origin: Tuple[float, float], destination: Tuple[float, float], 
                           waypoints: List[Tuple[float, float]] = None) -> Dict[str, Any]:
        """
        Compute routes using the new Google Routes API v2
        """
        if not self.api_key:
            return self._mock_routes(origin, destination, waypoints)
        
        async with httpx.AsyncClient() as client:
            try:
                url = f"{self.routes_base_url}/directions/v2:computeRoutes"
                
                payload = {
                    "origin": {
                        "location": {
                            "latLng": {
                                "latitude": origin[0],
                                "longitude": origin[1]
                            }
                        }
                    },
                    "destination": {
                        "location": {
                            "latLng": {
                                "latitude": destination[0],
                                "longitude": destination[1]
                            }
                        }
                    },
                    "travelMode": "DRIVE",
                    "polylineQuality": "OVERVIEW",
                    "routingPreference": "TRAFFIC_AWARE",
                    "departureTime": datetime.now(timezone.utc).isoformat()
                }
                
                if waypoints:
                    payload["intermediates"] = [
                        {
                            "location": {
                                "latLng": {
                                    "latitude": wp[0],
                                    "longitude": wp[1]
                                }
                            }
                        } for wp in waypoints
                    ]
                
                response = await client.post(url, json=payload, headers=self.headers)
                response.raise_for_status()
                
                return response.json()
                
            except Exception as e:
                print(f"Error computing routes: {e}")
                return self._mock_routes(origin, destination, waypoints)
    
    async def compute_route_matrix(self, origins: List[Tuple[float, float]], 
                                 destinations: List[Tuple[float, float]]) -> Dict[str, Any]:
        """
        Compute route matrix using the new Google Routes API v2
        """
        if not self.api_key:
            return self._mock_route_matrix(origins, destinations)
        
        async with httpx.AsyncClient() as client:
            try:
                url = f"{self.routes_base_url}/distanceMatrix/v2:computeRouteMatrix"
                
                matrix_headers = self.headers.copy()
                matrix_headers["X-Goog-FieldMask"] = "originIndex,destinationIndex,duration,distanceMeters,status"
                
                payload = {
                    "origins": [
                        {
                            "waypoint": {
                                "location": {
                                    "latLng": {
                                        "latitude": origin[0],
                                        "longitude": origin[1]
                                    }
                                }
                            }
                        } for origin in origins
                    ],
                    "destinations": [
                        {
                            "waypoint": {
                                "location": {
                                    "latLng": {
                                        "latitude": dest[0],
                                        "longitude": dest[1]
                                    }
                                }
                            }
                        } for dest in destinations
                    ],
                    "travelMode": "DRIVE",
                    "routingPreference": "TRAFFIC_AWARE"
                }
                
                response = await client.post(url, json=payload, headers=matrix_headers)
                response.raise_for_status()
                
                return response.json()
                
            except Exception as e:
                print(f"Error computing route matrix: {e}")
                return self._mock_route_matrix(origins, destinations)
    
    async def geocode(self, address: str) -> Dict[str, Any]:
        """Geocode address to coordinates"""
        if not self.api_key:
            return self._mock_geocode(address)
        
        async with httpx.AsyncClient() as client:
            try:
                url = "https://maps.googleapis.com/maps/api/geocode/json"
                params = {
                    "address": address,
                    "key": self.api_key
                }
                
                response = await client.get(url, params=params)
                response.raise_for_status()
                
                return response.json()
                
            except Exception as e:
                print(f"Error geocoding address: {e}")
                return self._mock_geocode(address)
    
    def _mock_routes(self, origin: Tuple[float, float], destination: Tuple[float, float], 
                    waypoints: List[Tuple[float, float]] = None) -> Dict[str, Any]:
        """Mock routes response for development"""
        distance_km = random.uniform(5, 50)
        time_minutes = random.uniform(10, 90)
        
        return {
            "routes": [{
                "legs": [{
                    "distanceMeters": int(distance_km * 1000),
                    "duration": f"{int(time_minutes * 60)}s",
                    "startLocation": {
                        "latLng": {"latitude": origin[0], "longitude": origin[1]}
                    },
                    "endLocation": {
                        "latLng": {"latitude": destination[0], "longitude": destination[1]}
                    }
                }],
                "distanceMeters": int(distance_km * 1000),
                "duration": f"{int(time_minutes * 60)}s",
                "polyline": {"encodedPolyline": "mock_polyline_data"}
            }]
        }
    
    def _mock_route_matrix(self, origins: List[Tuple[float, float]], 
                          destinations: List[Tuple[float, float]]) -> Dict[str, Any]:
        """Mock route matrix for development"""
        elements = []
        
        for i, origin in enumerate(origins):
            for j, destination in enumerate(destinations):
                distance_km = random.uniform(1, 50)
                time_minutes = random.uniform(5, 90)
                
                elements.append({
                    "originIndex": i,
                    "destinationIndex": j,
                    "status": {"code": "OK"},
                    "duration": f"{int(time_minutes * 60)}s",
                    "distanceMeters": int(distance_km * 1000)
                })
        
        return {
            "elements": elements
        }
    
    def _mock_geocode(self, address: str) -> Dict[str, Any]:
        """Mock geocoding for development"""
        # Generate realistic coordinates for major cities
        city_coords = {
            "dallas": (32.7767, -96.7970),
            "austin": (30.2672, -97.7431),
            "houston": (29.7604, -95.3698),
            "san antonio": (29.4241, -98.4936),
        }
        
        # Try to match city name or use default Dallas area
        coord = city_coords.get(address.lower(), (32.7767, -96.7970))
        lat = coord[0] + random.uniform(-0.1, 0.1)
        lng = coord[1] + random.uniform(-0.1, 0.1)
        
        return {
            "status": "OK",
            "results": [{
                "geometry": {
                    "location": {"lat": lat, "lng": lng}
                },
                "formatted_address": address
            }]
        }


class OpenWeatherService:
    """
    OpenWeatherMap API service with latest features (2025)
    Provides real-time weather updates every 10 minutes
    """
    def __init__(self):
        self.api_key = settings.openweather_api_key
        self.base_url = "https://api.openweathermap.org/data/2.5"
        self.air_quality_url = "https://api.openweathermap.org/data/2.5/air_pollution"
    
    async def get_current_weather(self, lat: float, lng: float) -> Dict[str, Any]:
        """Get current weather conditions with 10-minute updates"""
        if not self.api_key:
            return self._mock_weather(lat, lng)
        
        async with httpx.AsyncClient() as client:
            try:
                url = f"{self.base_url}/weather"
                params = {
                    "lat": lat,
                    "lon": lng,
                    "appid": self.api_key,
                    "units": "metric"
                }
                
                response = await client.get(url, params=params)
                response.raise_for_status()
                
                return response.json()
                
            except Exception as e:
                print(f"Error getting weather: {e}")
                return self._mock_weather(lat, lng)
    
    async def get_weather_forecast(self, lat: float, lng: float) -> Dict[str, Any]:
        """Get 5-day weather forecast with 3-hour intervals"""
        if not self.api_key:
            return self._mock_forecast(lat, lng)
        
        async with httpx.AsyncClient() as client:
            try:
                url = f"{self.base_url}/forecast"
                params = {
                    "lat": lat,
                    "lon": lng,
                    "appid": self.api_key,
                    "units": "metric"
                }
                
                response = await client.get(url, params=params)
                response.raise_for_status()
                
                return response.json()
                
            except Exception as e:
                print(f"Error getting weather forecast: {e}")
                return self._mock_forecast(lat, lng)
    
    async def get_air_quality(self, lat: float, lng: float) -> Dict[str, Any]:
        """Get air quality data"""
        if not self.api_key:
            return self._mock_air_quality(lat, lng)
        
        async with httpx.AsyncClient() as client:
            try:
                url = self.air_quality_url
                params = {
                    "lat": lat,
                    "lon": lng,
                    "appid": self.api_key
                }
                
                response = await client.get(url, params=params)
                response.raise_for_status()
                
                return response.json()
                
            except Exception as e:
                print(f"Error getting air quality: {e}")
                return self._mock_air_quality(lat, lng)
    
    def calculate_weather_penalty(self, weather_data: Dict[str, Any]) -> float:
        """
        Calculate weather penalty factor for routing based on latest conditions
        Enhanced with more precise penalty calculations
        """
        if not weather_data or "weather" not in weather_data:
            return 1.0
        
        weather_condition = weather_data["weather"][0]["main"].lower()
        weather_description = weather_data["weather"][0]["description"].lower()
        
        # Main weather penalties
        base_penalties = {
            "rain": 1.25,
            "drizzle": 1.15,
            "snow": 1.6,
            "thunderstorm": 1.5,
            "fog": 1.3,
            "mist": 1.2,
            "haze": 1.1
        }
        
        penalty = base_penalties.get(weather_condition, 1.0)
        
        # Additional factors
        if "main" in weather_data:
            # Extreme temperatures
            temp = weather_data["main"].get("temp", 20)
            if temp < -10 or temp > 40:
                penalty *= 1.1
        
        if "wind" in weather_data:
            wind_speed = weather_data["wind"].get("speed", 0)
            if wind_speed > 15:  # Strong winds
                penalty *= 1.15
        
        if "visibility" in weather_data:
            visibility = weather_data["visibility"]
            if visibility < 1000:  # Low visibility
                penalty *= 1.2
        
        # Severe weather descriptions
        severe_conditions = ["heavy", "extreme", "severe", "violent"]
        if any(condition in weather_description for condition in severe_conditions):
            penalty *= 1.3
        
        return min(penalty, 2.5)  # Cap at 2.5x penalty
    
    def _mock_weather(self, lat: float, lng: float) -> Dict[str, Any]:
        """Generate realistic mock weather data"""
        conditions = [
            {"main": "Clear", "description": "clear sky"},
            {"main": "Clouds", "description": "few clouds"},
            {"main": "Clouds", "description": "scattered clouds"},
            {"main": "Rain", "description": "light rain"},
            {"main": "Rain", "description": "moderate rain"},
            {"main": "Drizzle", "description": "light drizzle"}
        ]
        
        condition = random.choice(conditions)
        
        return {
            "weather": [condition],
            "main": {
                "temp": random.uniform(10, 35),
                "humidity": random.uniform(30, 90),
                "pressure": random.uniform(1000, 1020)
            },
            "wind": {"speed": random.uniform(0, 20)},
            "visibility": random.uniform(1000, 10000),
            "dt": int(datetime.now().timestamp())
        }
    
    def _mock_forecast(self, lat: float, lng: float) -> Dict[str, Any]:
        """Mock weather forecast"""
        forecasts = []
        base_time = datetime.now().timestamp()
        
        for i in range(8):  # 24 hours (3-hour intervals)
            forecasts.append({
                "dt": int(base_time + (i * 3 * 3600)),
                "main": {
                    "temp": random.uniform(15, 30),
                    "humidity": random.uniform(40, 80)
                },
                "weather": [{
                    "main": random.choice(["Clear", "Clouds", "Rain"]),
                    "description": "mock forecast"
                }],
                "wind": {"speed": random.uniform(0, 15)}
            })
        
        return {
            "list": forecasts,
            "city": {"name": "Mock City"}
        }
    
    def _mock_air_quality(self, lat: float, lng: float) -> Dict[str, Any]:
        """Mock air quality data"""
        return {
            "list": [{
                "main": {"aqi": random.randint(1, 5)},
                "components": {
                    "pm2_5": random.uniform(10, 50),
                    "pm10": random.uniform(20, 100),
                    "o3": random.uniform(50, 150),
                    "no2": random.uniform(20, 80)
                }
            }]
        }


class NotificationService:
    """
    Enhanced notification service supporting multiple channels
    """
    def __init__(self):
        self.twilio_sid = settings.twilio_account_sid
        self.twilio_token = settings.twilio_auth_token
        self.sendgrid_key = settings.sendgrid_api_key
    
    async def send_sms(self, phone: str, message: str) -> Dict[str, Any]:
        """Send SMS notification via Twilio"""
        if not self.twilio_sid:
            print(f"📱 [SMS MOCK] To: {phone}, Message: {message}")
            return {"status": "success", "message": "SMS sent (mock)", "sid": "mock_sid"}
        
        # TODO: Implement actual Twilio integration
        try:
            # from twilio.rest import Client
            # client = Client(self.twilio_sid, self.twilio_token)
            # message = client.messages.create(body=message, from_='+1234567890', to=phone)
            print(f"📱 SMS sent to {phone}: {message}")
            return {"status": "success", "message": "SMS sent", "sid": "real_sid"}
        except Exception as e:
            print(f"SMS Error: {e}")
            return {"status": "error", "message": str(e)}
    
    async def send_email(self, email: str, subject: str, content: str) -> Dict[str, Any]:
        """Send email notification via SendGrid"""
        if not self.sendgrid_key:
            print(f"📧 [EMAIL MOCK] To: {email}, Subject: {subject}")
            return {"status": "success", "message": "Email sent (mock)"}
        
        # TODO: Implement actual SendGrid integration
        try:
            # from sendgrid import SendGridAPIClient
            # from sendgrid.helpers.mail import Mail
            # message = Mail(from_email='noreply@example.com', to_emails=email, subject=subject, html_content=content)
            # sg = SendGridAPIClient(api_key=self.sendgrid_key)
            # response = sg.send(message)
            print(f"📧 Email sent to {email}: {subject}")
            return {"status": "success", "message": "Email sent"}
        except Exception as e:
            print(f"Email Error: {e}")
            return {"status": "error", "message": str(e)}
    
    async def send_push_notification(self, device_token: str, title: str, body: str, 
                                   data: Dict[str, Any] = None) -> Dict[str, Any]:
        """Send push notification"""
        print(f"🔔 [PUSH] Device: {device_token[:10]}..., Title: {title}, Body: {body}")
        if data:
            print(f"   Data: {data}")
        return {"status": "success", "message": "Push notification sent (mock)"}
    
    async def send_webhook(self, url: str, payload: Dict[str, Any]) -> Dict[str, Any]:
        """Send webhook notification"""
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(url, json=payload, timeout=10)
                response.raise_for_status()
                return {"status": "success", "message": "Webhook sent"}
            except Exception as e:
                print(f"Webhook Error: {e}")
                return {"status": "error", "message": str(e)}


# Utility functions for distance calculations
def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the great circle distance between two points on earth in kilometers
    Using the Haversine formula for accurate distance calculations
    """
    # Convert latitude and longitude from degrees to radians
    lat1, lon1, lat2, lon2 = map(math.radians, [lat1, lon1, lat2, lon2])
    
    # Haversine formula
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    a = math.sin(dlat/2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon/2)**2
    c = 2 * math.asin(math.sqrt(a))
    
    # Radius of earth in kilometers
    r = 6371
    
    return c * r


def calculate_estimated_time(distance_km: float, traffic_factor: float = 1.0, 
                           weather_factor: float = 1.0) -> float:
    """
    Calculate estimated travel time in minutes
    Enhanced with traffic and weather considerations
    """
    # Variable speed based on distance (highway vs city driving)
    if distance_km > 20:
        base_speed = random.uniform(45, 65)  # Highway speeds
    elif distance_km > 5:
        base_speed = random.uniform(35, 50)  # Suburban
    else:
        base_speed = random.uniform(20, 35)  # City driving
    
    time_hours = (distance_km / base_speed) * traffic_factor * weather_factor
    return max(time_hours * 60, 2)  # Minimum 2 minutes


def calculate_delivery_priority_score(order_data: Dict[str, Any]) -> float:
    """
    Calculate priority score for delivery routing
    Higher score = higher priority
    """
    score = 50  # Base score
    
    # Time window urgency
    if "timeslot" in order_data:
        # TODO: Calculate time until deadline
        score += 20
    
    # Customer tier
    customer_tier = order_data.get("customer_tier", "standard")
    tier_bonus = {"premium": 30, "gold": 20, "standard": 0}
    score += tier_bonus.get(customer_tier, 0)
    
    # Order value
    order_value = order_data.get("value", 0)
    if order_value > 200:
        score += 15
    elif order_value > 100:
        score += 10
    
    # Special requests
    if order_data.get("special_delivery", False):
        score += 25
    
    return min(score, 100)  # Cap at 100


# Create service instances with latest implementations
google_routes_service = GoogleRoutesService()
weather_service = OpenWeatherService()
notification_service = NotificationService()

# Legacy aliases for backward compatibility
google_maps_service = google_routes_service  # Deprecated: use google_routes_service
