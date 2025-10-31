// API client for connecting frontend to backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';
const WS_BASE_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000';

export interface Location {
  lat: number;
  lng: number;
  address: string;
}

export interface OrderPreferences {
  timeslot: {
    from_time: string;
    to_time: string;
  };
  delivery_notes?: string;
  priority: 'LOW' | 'NORMAL' | 'HIGH';
}

export interface Order {
  order_id: string;
  customer_id: string;
  pickup_location: Location;
  delivery_address: Location;
  preferences: OrderPreferences;
  status: string;
  assigned_driver_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Driver {
  driver_id: string;
  name: string;
  vehicle_type: string;
  current_location: Location;
  availability: {
    shift_start: string;
    shift_end: string;
  };
  capacity: number;
  status: string;
}

export interface RouteInfo {
  driver_id: string;
  stops: Array<{
    order_id: string;
    location: Location;
    eta: string;
    status: string;
  }>;
  total_distance: number;
  total_time: number;
  efficiency_score: number;
}

export interface RouteOptimizationResult {
  status: string;
  optimized_routes: Record<string, RouteInfo>;
  optimization_time: string;
  savings: {
    time_saved: number;
    fuel_saved: number;
    cost_saved: number;
  };
}

export interface DashboardData {
  total_orders: number;
  active_drivers: number;
  completion_rate: number;
  avg_delivery_time: number;
  real_time_metrics: {
    orders_in_progress: number;
    successful_deliveries: number;
    failed_deliveries: number;
  };
}

export interface AnalyticsData {
  hourly_stats: Array<{
    hour: string;
    orders: number;
    completion_rate: number;
  }>;
  driver_performance: Array<{
    driver_id: string;
    name: string;
    efficiency: number;
    orders_completed: number;
  }>;
}

export interface Timeslot {
  from_time: string;
  to_time: string;
}

export interface WebSocketMessage {
  type: string;
  data: unknown;
  timestamp: string;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // Order management endpoints
  async createOrder(orderData: Omit<Order, 'order_id' | 'created_at' | 'updated_at' | 'status'>): Promise<Order> {
    return this.request<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async getOrder(orderId: string): Promise<Order> {
    return this.request<Order>(`/orders/${orderId}`);
  }

  async updateOrder(orderId: string, updates: Partial<Pick<Order, 'preferences' | 'delivery_address'>>): Promise<Order> {
    return this.request<Order>(`/orders/${orderId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async getOrders(filters?: { status?: string; customer_id?: string; limit?: number }): Promise<Order[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.customer_id) params.append('customer_id', filters.customer_id);
    if (filters?.limit) params.append('limit', filters.limit.toString());
    
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request<Order[]>(`/orders${query}`);
  }

  // Driver management endpoints
  async getDrivers(): Promise<Driver[]> {
    return this.request<Driver[]>('/drivers');
  }

  async getDriverRoute(driverId: string): Promise<RouteInfo> {
    return this.request<RouteInfo>(`/drivers/${driverId}/route`);
  }

  async updateDriverLocation(driverId: string, location: { lat: number; lng: number }): Promise<void> {
    return this.request<void>(`/drivers/${driverId}/location`, {
      method: 'POST',
      body: JSON.stringify(location),
    });
  }

  async updateDriverEvent(driverId: string, event: { event_type: string; order_id: string; meta?: Record<string, unknown> }): Promise<void> {
    return this.request<void>(`/drivers/${driverId}/event`, {
      method: 'POST',
      body: JSON.stringify(event),
    });
  }

  // Dashboard and analytics endpoints
  async getDashboardData(): Promise<DashboardData> {
    return this.request<DashboardData>('/dashboard/overview');
  }

  async getRoutes(): Promise<Record<string, RouteInfo>> {
    return this.request<Record<string, RouteInfo>>('/dashboard/routes');
  }

  async getAnalytics(): Promise<AnalyticsData> {
    return this.request<AnalyticsData>('/dashboard/analytics');
  }

  // Simulation endpoints for demo
  async simulateTrafficUpdate(segmentId: string, trafficWeight: number): Promise<void> {
    return this.request<void>('/simulate/traffic', {
      method: 'POST',
      body: JSON.stringify({ segment_id: segmentId, traffic_weight: trafficWeight }),
    });
  }

  async simulateCustomerChange(orderId: string, newTimeslot: Timeslot, notes?: string): Promise<RouteOptimizationResult> {
    return this.request<RouteOptimizationResult>('/simulate/customer_change', {
      method: 'POST',
      body: JSON.stringify({ order_id: orderId, new_timeslot: newTimeslot, notes }),
    });
  }

  // Demo data creation
  async createSampleData(): Promise<void> {
    return this.request<void>('/demo/create_sample_data', {
      method: 'POST',
    });
  }

  // Health check
  async healthCheck(): Promise<{ status: string; services: Record<string, string> }> {
    return this.request<{ status: string; services: Record<string, string> }>('/health');
  }
}

// WebSocket client for real-time updates
export class WebSocketClient {
  private ws: WebSocket | null = null;
  private url: string;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  constructor(clientType: string = 'dashboard') {
    this.url = `${WS_BASE_URL}/dashboard/ws?client_type=${clientType}`;
  }

  connect(onMessage: (data: WebSocketMessage) => void, onError?: (error: Event) => void): void {
    try {
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        console.log('✅ WebSocket connected');
        this.reconnectAttempts = 0;
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          onMessage(data);
        } catch (error) {
          console.error('❌ Error parsing WebSocket message:', error);
        }
      };

      this.ws.onclose = () => {
        console.log('❌ WebSocket disconnected');
        this.attemptReconnect(onMessage, onError);
      };

      this.ws.onerror = (error) => {
        console.error('❌ WebSocket error:', error);
        if (onError) onError(error);
      };
    } catch (error) {
      console.error('❌ Error creating WebSocket:', error);
    }
  }

  private attemptReconnect(onMessage: (data: WebSocketMessage) => void, onError?: (error: Event) => void): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`🔄 Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      
      setTimeout(() => {
        this.connect(onMessage, onError);
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      console.error('❌ Max reconnection attempts reached');
    }
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  send(data: Record<string, unknown>): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    } else {
      console.error('❌ WebSocket not connected');
    }
  }
}

// Export singleton instance
export const apiClient = new ApiClient();
export default apiClient;
