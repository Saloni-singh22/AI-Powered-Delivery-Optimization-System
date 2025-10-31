# 🛠️ MVP Blueprint: AI-Powered Micro-Adaptive Last-Mile Delivery Engine

---

## 🌟 Core MVP Features

1. **Customer Order Placement & Preferences**
   - Customers place orders with pickup/delivery addresses, contact details, and preferences (e.g., timeslot, delivery notes like "Leave at gate").

2. **Real-Time Customer Updates**
   - Customers can modify orders (timeslot, address, notes) post-placement, triggering immediate route reoptimization.

3. **Driver App**
   - Drivers view live-optimized routes, manage delivery stops, and update statuses (e.g., "Picked Up," "Delivered," "Issue Reported").
   - Real-time driver location updates via mobile app GPS.

4. **Dispatcher Dashboard**
   - Real-time visualization of all routes, driver statuses, and KPIs, with simulation tools for testing customer/traffic changes.

5. **AI-Driven Route Optimization**
   - Dynamically reassigns orders and reorders stops based on new orders, customer updates, driver locations, traffic, and weather conditions.

6. **Analytics**
   - Tracks completion rate (%), average delivery time (minutes), and counts of failed/dropped deliveries.

7. **Push Notifications**
   - Event-driven alerts (WebSocket, email, SMS) for ETA changes, route updates, and delivery milestones.

---

## 🏗️ System Architecture

```
┌────────────────────┐         ┌────────────────────┐
│ Customer (Next.js) │         │ Driver (Next.js)   │
└────────────┬───────┘         └──────▲─────────────┘
             │                        │
      (REST/WebSocket)          (REST/WebSocket)
             │                        │
       ┌─────▼────────────┐    ┌──────┴─────────────┐
       │   FastAPI API    │◄───┤ Dispatcher UI     │
       └──────┬───────────┘    └──────────▲────────┘
              │                           │
       ┌──────▼──────┐    ┌──────────────┴──────────┐
       │ MongoDB     │    │ Neo4j (Graph DB)        │
       └──────┬──────┘    └──────────────┬──────────┘
              │                          │
       ┌──────▼──────────┐    ┌──────────▼──────────┐
       │ Traffic/Map APIs│    │ AI/NLP (Python)     │
       └──────┬──────────┘    └──────────────▲──────┘
              │                             │
              └──────────────┐    ┌─────────┴────────┐
                             │    │ Notification     │
                             └────► Service          │
                                  └──────────────────┘
```

- **Frontend**: Next.js for responsive customer, driver, and dispatcher interfaces.
- **Backend**: FastAPI for API orchestration, optimization logic, and external integrations.
- **Databases**:
  - **MongoDB**: Stores transactional data (orders, customers, drivers, events, analytics).
  - **Neo4j**: Manages graph-based routing and relationships.
- **External Services**:
  - **Google Maps/OpenRouteService**: Provides distance, ETA, and traffic data.
  - **OpenWeather**: Supplies weather data for route adjustments.
  - **Twilio/SendGrid**: Handles SMS/email notifications; WebSocket for real-time updates.

---

## 📋 Data Models & Core Parameters

### Entities & Core Fields

- **Order**
  ```json
  {
    "order_id": "string",
    "customer_id": "string",
    "pickup_location": {"lat": "float", "lng": "float", "address": "string"},
    "delivery_address": {"lat": "float", "lng": "float", "address": "string"},
    "preferences": {
      "timeslot": {"from": "datetime", "to": "datetime"},
      "delivery_notes": "string",
      "priority": "LOW|NORMAL|HIGH"
    },
    "status": "PLACED|ACCEPTED|ENROUTE|DELIVERED|CANCELLED|FAILED",
    "assigned_driver_id": "string",
    "created_at": "datetime",
    "updated_at": "datetime"
  }
  ```

- **Customer**
  ```json
  {
    "customer_id": "string",
    "name": "string",
    "contact": {"phone": "string", "email": "string"},
    "default_addresses": [{"lat": "float", "lng": "float", "address": "string"}]
  }
  ```

- **Driver**
  ```json
  {
    "driver_id": "string",
    "name": "string",
    "vehicle_type": "bike|car|truck",
    "availability": {"shift_start": "datetime", "shift_end": "datetime"},
    "current_location": {"lat": "float", "lng": "float"},
    "capacity": "int",
    "created_at": "datetime",
    "updated_at": "datetime"
  }
  ```

- **Warehouse**
  ```json
  {
    "warehouse_id": "string",
    "location": {"lat": "float", "lng": "float"},
    "address": "string"
  }
  ```

- **Event**
  ```json
  {
    "event_id": "string",
    "type": "PLACED|UPDATED|DELIVERED|FAILED|ISSUE_REPORTED",
    "actor_id": "string",
    "order_id": "string",
    "timestamp": "datetime",
    "meta": {"details": "string"}
  }
  ```

- **Analytics**
  ```json
  {
    "snapshot_time": "datetime",
    "completed": "int",
    "in_progress": "int",
    "failed": "int",
    "avg_time": "float",
    "avg_delay": "float"
  }
  ```

### Optimization Parameters

| Parameter            | Source                      | Role in System                          | Example Value           |
|----------------------|-----------------------------|-----------------------------------------|-------------------------|
| Timeslot             | Order                       | Delivery window constraint              | "14:00–16:00"           |
| Delivery Notes       | Order                       | Route inclusion/exclusion               | "Leave at gate"         |
| Traffic ETA/Speed    | Map API                     | Adjusts edge cost                       | 15 min, 1.2x multiplier |
| Weather Penalty      | Weather API                 | Increases route cost/time               | 1.3x penalty            |
| Driver Location      | Driver App (polling)        | Dynamic route start point               | (40.7128, -74.0060)    |
| Shift Schedule       | Driver                      | Constrains availability                 | 09:00–17:00             |
| Vehicle Capacity     | Driver                      | Limits order assignments                | 10 orders               |
| Priority             | Order                       | Prioritizes delivery                    | HIGH                    |
| Order Status         | System/Driver               | Triggers rerouting                      | DELIVERED               |
| Route Feasibility    | Map API                     | Removes blocked routes                  | Road closed             |

### Optimization Objective
- **Constraints**:
  - Deliver within timeslot.
  - Respect driver shift hours and vehicle capacity.
  - Adhere to delivery notes (e.g., avoid specific routes).
- **Minimize**:
  - Total delivery time and fuel consumption.
  - Route changes to maintain user experience.

---

## 🗄️ Neo4j Graph Model

### Nodes
- **Order**: `order_id`, `lat`, `lng`, `status`, `timeslot`, `priority`, `notes`
- **Customer**: `customer_id`, `contact`, `location` (lat, lng)
- **Driver**: `driver_id`, `current_location`, `shift`, `vehicle_type`, `capacity`
- **Warehouse**: `warehouse_id`, `location` (lat, lng)
- **DeliveryPoint**: `point_id`, `address`, `lat`, `lng`

### Edges
- **ROUTE**: Between `DeliveryPoints`. Properties:
  - `distance`: Meters (from Map API).
  - `est_time`: Seconds (Map API with traffic).
  - `traffic_weight`: Multiplier (1.0 = no delay, >1.0 = delay).
  - `weather_penalty`: Multiplier for adverse conditions.
  - `last_updated`: Timestamp.
- **ASSIGNED_TO**: `(Order)-[:ASSIGNED_TO]->(Driver)`.
- **LOCATED_AT**: `(Order|Driver|Customer)-[:LOCATED_AT]->(DeliveryPoint|Warehouse)`.

### Distance & ETA Calculation
- **Source**: Google Maps/OpenRouteService API provides distance (meters) and ETA (seconds) between node pairs (e.g., `Warehouse` to `DeliveryPoint`).
- **Storage**: Stored as `distance` and `est_time` on `ROUTE` edges.
- **Updates**: Refreshed on traffic/weather changes or periodic batch (every 30–60 seconds).

---

## 🧠 Optimization & Algorithmic Flow

### Triggers
- New or updated orders (timeslot, address, notes).
- Driver location updates (via app GPS).
- Traffic/weather updates (API-driven).
- Delivery events (completed, failed).
- Periodic batch optimization (every 30–60 seconds).

### Optimization Pipeline
1. Fetch active orders (`status != DELIVERED`) and available drivers from MongoDB/Neo4j.
2. Update `ROUTE` edge properties (`distance`, `est_time`, `traffic_weight`, `weather_penalty`) using Map/Weather APIs.
3. For each driver:
   - Filter orders by timeslot compatibility and proximity to `current_location`.
   - Apply **greedy nearest neighbor**:
     - Start at `current_location`.
     - Select nearest order within timeslot and respecting notes.
     - Repeat until capacity or shift time is exhausted.
   - Use Neo4j’s `shortestPath` (Dijkstra’s algorithm) for each leg:
     ```cypher
     MATCH (d:Driver {driver_id: $id}), (o:Order)
     WHERE o.status = 'PLACED'
       AND o.preferences.timeslot.from <= $now <= o.preferences.timeslot.to
     RETURN shortestPath((d)-[:ROUTE*]->(o)),
            reduce(ttl=0, rel in relationships((d)-[:ROUTE*]->(o)) | ttl + rel.est_time) AS total_time
     ORDER BY total_time LIMIT 1
     ```
4. Assign orders via `ASSIGNED_TO` edges in Neo4j.
5. Push updates to frontends via WebSocket and notification service.

### Traffic/Weather Integration
- **Traffic**: Map API updates `est_time` and `traffic_weight` (e.g., 1.2x for congestion).
- **Weather**: OpenWeather API adds `weather_penalty` (e.g., 1.3x for rain), impacting route selection.
- **Handling**: Unavailable routes (e.g., road closures) are removed from Neo4j.

### Customer Preferences
- **Timeslot**: Constrains delivery window in optimization queries.
- **Notes**: Parsed (manually or via NLP) to exclude routes (e.g., "Avoid stairs").
- **Priority**: High-priority orders are scheduled earlier or assigned to faster drivers.

---

## 🛣️ FastAPI Endpoints

| Method | Endpoint                        | Description                              | Request Body / Parameters                           |
|--------|---------------------------------|------------------------------------------|-----------------------------------------------------|
| POST   | `/orders/`                      | Create order                             | `{ "customer_id": "string", "pickup_location": {}, "delivery_address": {}, "preferences": {} }` |
| PUT    | `/orders/{order_id}`            | Update order details                     | `{ "preferences": { "timeslot": {}, "notes": "string", "priority": "string" } }` |
| GET    | `/orders/{order_id}`            | Fetch order status                       | `order_id` (path)                                   |
| GET    | `/drivers/{driver_id}/route`    | Get driver’s route                       | `driver_id` (path)                                  |
| POST   | `/drivers/{driver_id}/event`    | Log delivery event                       | `{ "event_type": "string", "order_id": "string", "meta": {} }` |
| POST   | `/drivers/{driver_id}/location` | Update driver GPS                        | `{ "lat": "float", "lng": "float" }`                |
| GET    | `/dashboard/routes`             | View all routes                          | None                                                |
| POST   | `/traffic/update`               | Simulate traffic update                  | `{ "segment_id": "string", "traffic_weight": "float" }` |
| POST   | `/simulate/customer_change`     | Simulate order change                    | `{ "order_id": "string", "new_timeslot": {}, "notes": "string" }` |

---

## 🗃️ MongoDB Schemas

(As defined above for Order, Customer, Driver, Warehouse, Event, Analytics)

---

## 🖥️ Next.js Endpoints & Features

### Customer Portal
- **/order**: Form to create orders (POST `/orders/`).
- **/track/[order_id]**: Live status, ETA, map, and notification log (GET `/orders/{order_id}`).
- **/update/[order_id]**: Update timeslot, address, notes (PUT `/orders/{order_id}`).

### Driver App
- **/driver/route**: Displays route with stops (GET `/drivers/{driver_id}/route`).
- **/driver/event**: Logs delivery events (POST `/drivers/{driver_id}/event`).
- **Background**: Sends GPS updates every 30 seconds (POST `/drivers/{driver_id}/location`).

### Dispatcher Dashboard
- **/dashboard**: Real-time route overview, KPIs, and map (GET `/dashboard/routes`).
- **/sim/test**: Simulates customer/traffic changes (POST `/simulate/customer_change`).
- **Map**: Leaflet.js with polylines (routes) and markers (stops, color-coded by status).

---

## 🚦 Notification System

- **Triggers**: Order updates, route changes, ETA shifts, delivery events.
- **Channels**: WebSocket (real-time), Twilio (SMS), SendGrid (email).
- **Payload**:
  ```json
  {
    "event_type": "ETA_CHANGED",
    "order_id": "string",
    "old_eta": "datetime",
    "new_eta": "datetime",
    "note": "string",
    "affected_party": "customer|driver|dispatcher"
  }
  ```

---

## 📊 Analytics Dashboard

- **Metrics**: Completion rate (%), avg. delivery time, failed/dropped counts.
- **Visuals**: Color-coded thresholds (e.g., red for >10% failure rate).

---

## ⚡ Demo Script & Pitch

### Pitch Narrative
- **Problem**: "Static delivery systems struggle with dynamic customer needs and real-time disruptions like traffic, costing time and money."
- **Solution**: "Our AI-powered engine optimizes routes instantly using Neo4j, adapting to customer changes, traffic, and weather."
- **Impact**:
  - **Cost**: Reduced fuel and labor via optimized routes.
  - **Speed**: Faster deliveries with real-time adjustments.
  - **Satisfaction**: Flexible updates enhance customer experience.
- **Technology**:
  - FastAPI: High-performance backend.
  - Next.js: Seamless UI.
  - Neo4j: Graph-based routing.
  - Map/Weather APIs: Live data integration.

### Demo Flow
1. Customer places order via `/order`.
2. Customer updates timeslot/address via `/update/[order_id]`.
3. Dispatcher dashboard (`/dashboard`) and driver app (`/driver/route`) reflect new route/ETA.
4. Simulate traffic delay (`/traffic/update`); system reoptimizes and notifies all parties.

### Why It Wins
- **Innovation**: Neo4j’s graph-based optimization is unique and efficient.
- **Practicality**: Aligns with Walmart’s cost and efficiency goals.
- **Scalability**: Ready for future enhancements like ML or autonomous vehicles.

---

## 🚀 Future Enhancements
- ML-based optimization (e.g., reinforcement learning).
- Advanced NLP for parsing complex delivery notes.
- Predictive analytics for delivery trends.

---

## ✅ Prioritized MVP Checklist

| Component             | Must-Have (MVP)            | Nice-to-Have             |
|-----------------------|----------------------------|--------------------------|
| Order Flow            | CRUD, updates              |                          |
| Route Optimization    | Greedy + traffic/weather   | ML solver                |
| Dashboard/Maps        | Leaflet.js, real-time      | Google Maps, animations  |
| Notifications         | WebSocket                  | SMS/email                |
| Analytics             | KPIs                       | Historical trends        |
| UI/UX                 | Functional, responsive     | Polished design          |
| Demo                  | End-to-end flow            | Advanced simulations     |

---

## 💡 Optimization Parameter Table

| Parameter            | Type       | Applies To | Example Value           | Purpose                     |
|----------------------|------------|------------|-------------------------|-----------------------------|
| Timeslot             | Timespan   | Order      | "14:00–16:00"           | Delivery window constraint  |
| Delivery Notes       | String     | Order      | "Leave at gate"         | Route filtering            |
| Driver Location      | Lat, Lng   | Driver     | (40.7128, -74.0060)    | Route start point          |
| Vehicle Capacity     | Integer    | Driver     | 10                      | Assignment limit           |
| Priority             | Enum       | Order      | HIGH                    | Delivery weighting         |
| Traffic Multiplier   | Float      | Route      | 1.2                     | ETA adjustment             |
| Weather Penalty      | Float      | Route      | 1.3                     | Delay/risk adjustment      |

---

## 📋 Demo Cheat Sheet
- **Trigger**: Customer updates order (`/orders/{id}`).
- **Flow**: FastAPI → Neo4j optimization → WebSocket updates map, ETA, and notifications.
- **Showcase**: Analytics refresh with KPIs, map updates with route changes.

This blueprint is a developer-ready, judge-impressing plan for a hackathon-winning solution, optimized for clarity and impact!
