'use client';

import { useEffect, useState, useRef } from 'react';
import Map, { Marker, Popup, Source, Layer } from 'react-map-gl/maplibre';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { MapPin, Zap, Truck, User, Package } from 'lucide-react';
import 'maplibre-gl/dist/maplibre-gl.css';

interface MapLocation {
  id: string;
  lat: number;
  lng: number;
  type: 'driver' | 'customer' | 'warehouse';
  title: string;
  description: string;
  status?: 'pending' | 'in-progress' | 'completed';
}

interface RouteData {
  driverId: string;
  driverName: string;
  path: [number, number][];
  color: string;
  status: 'active' | 'completed' | 'planned';
}

export default function LiveMap() {
  const [locations, setLocations] = useState<MapLocation[]>([]);
  const [routes, setRoutes] = useState<RouteData[]>([]);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<MapLocation | null>(null);
  const [viewState, setViewState] = useState({
    longitude: 77.1005,
    latitude: 28.7050,
    zoom: 10
  });

  const mapRef = useRef(null);

  useEffect(() => {
    // Initialize demo data
    const demoLocations: MapLocation[] = [
      // Warehouse
      {
        id: 'warehouse-1',
        lat: 28.7041,
        lng: 77.1025,
        type: 'warehouse',
        title: 'Walmart Distribution Center',
        description: 'Main distribution hub for Delhi NCR area'
      },
      // Drivers
      {
        id: 'driver-1',
        lat: 28.6139,
        lng: 77.2090,
        type: 'driver',
        title: 'Rajesh Kumar',
        description: 'Delivering to 3 locations',
        status: 'in-progress'
      },
      {
        id: 'driver-2',
        lat: 28.6507,
        lng: 77.2334,
        type: 'driver',
        title: 'Sunita Devi',
        description: 'Delivering to 2 locations',
        status: 'in-progress'
      },
      {
        id: 'driver-3',
        lat: 28.5494,
        lng: 77.2500,
        type: 'driver',
        title: 'Ravi Sharma',
        description: 'Delivering to 4 locations',
        status: 'in-progress'
      },
      // Customers
      {
        id: 'customer-1',
        lat: 28.6139,
        lng: 77.2090,
        type: 'customer',
        title: 'Priya Sharma',
        description: 'Connaught Place, Delhi',
        status: 'pending'
      },
      {
        id: 'customer-2',
        lat: 28.6507,
        lng: 77.2334,
        type: 'customer',
        title: 'Amit Singh',
        description: 'Karol Bagh, Delhi',
        status: 'completed'
      },
      {
        id: 'customer-3',
        lat: 28.5494,
        lng: 77.2500,
        type: 'customer',
        title: 'Neha Gupta',
        description: 'Lajpat Nagar, Delhi',
        status: 'in-progress'
      }
    ];

    const demoRoutes: RouteData[] = [
      {
        driverId: 'driver-1',
        driverName: 'Rajesh Kumar',
        path: [[77.1025, 28.7041], [77.2090, 28.6139]],
        color: '#3B82F6',
        status: 'active'
      },
      {
        driverId: 'driver-2',
        driverName: 'Sunita Devi',
        path: [[77.1025, 28.7041], [77.2334, 28.6507]],
        color: '#10B981',
        status: 'active'
      },
      {
        driverId: 'driver-3',
        driverName: 'Ravi Sharma',
        path: [[77.1025, 28.7041], [77.2500, 28.5494]],
        color: '#F59E0B',
        status: 'active'
      }
    ];

    setLocations(demoLocations);
    setRoutes(demoRoutes);

    // Simulate real-time updates
    const interval = setInterval(() => {
      setLocations(prev => prev.map(loc => {
        if (loc.type === 'driver') {
          return {
            ...loc,
            lat: loc.lat + (Math.random() - 0.5) * 0.001,
            lng: loc.lng + (Math.random() - 0.5) * 0.001
          };
        }
        return loc;
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const triggerRouteOptimization = () => {
    setIsOptimizing(true);
    setTimeout(() => {
      setIsOptimizing(false);
    }, 2000);
  };

  const focusOnDriver = (driver: MapLocation) => {
    setSelectedDriver(driver.id);
    setViewState({
      longitude: driver.lng,
      latitude: driver.lat,
      zoom: 15
    });
    setSelectedLocation(driver);

    // Auto-deselect after 3 seconds
    setTimeout(() => {
      setSelectedDriver(null);
    }, 3000);
  };

  const getMarkerColor = (type: string, status?: string) => {
    switch (type) {
      case 'warehouse':
        return '#0071CE'; // Walmart blue
      case 'driver':
        return '#3B82F6'; // Blue
      case 'customer':
        switch (status) {
          case 'completed':
            return '#10B981'; // Green
          case 'in-progress':
            return '#F59E0B'; // Orange
          default:
            return '#EF4444'; // Red
        }
      default:
        return '#6B7280'; // Gray
    }
  };

  const getMarkerIcon = (type: string) => {
    switch (type) {
      case 'warehouse':
        return '🏢';
      case 'driver':
        return '🚛';
      case 'customer':
        return '📍';
      default:
        return '📍';
    }
  };

  const routeLayerData = {
    type: 'FeatureCollection' as const,
    features: routes.map(route => ({
      type: 'Feature' as const,
      geometry: {
        type: 'LineString' as const,
        coordinates: route.path
      },
      properties: {
        color: route.color,
        driverId: route.driverId,
        status: route.status
      }
    }))
  };

  const routeLayer = {
    id: 'route-layer',
    type: 'line' as const,
    paint: {
      'line-color': '#3B82F6',
      'line-width': 4,
      'line-opacity': 0.8
    }
  };

  return (
    <div className="h-[700px] bg-white rounded-xl shadow-lg border-0 overflow-hidden">
      {/* Header Section */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500 rounded-lg">
              <MapPin className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Live Route Visualization</h2>
              <p className="text-sm text-gray-600">Real-time tracking • Delhi NCR area</p>
            </div>
          </div>
          <Button
            onClick={triggerRouteOptimization}
            disabled={isOptimizing}
            className="bg-blue-500 hover:bg-blue-600 text-white shadow-lg"
          >
            <Zap className="h-4 w-4 mr-2" />
            {isOptimizing ? 'Optimizing...' : 'Re-optimize'}
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="h-[calc(100%-88px)] flex">
        {/* Map Section */}
        <div className="flex-1 relative">
          <Map
            ref={mapRef}
            {...viewState}
            onMove={evt => setViewState(evt.viewState)}
            style={{ width: '100%', height: '100%' }}
            mapStyle="https://basemaps.cartocdn.com/gl/positron-gl-style/style.json"
          >
            {/* Route lines */}
            <Source id="routes" type="geojson" data={routeLayerData}>
              <Layer {...routeLayer} />
            </Source>

            {/* Location markers */}
            {locations.map((location) => (
              <Marker
                key={location.id}
                longitude={location.lng}
                latitude={location.lat}
                anchor="center"
                onClick={() => setSelectedLocation(location)}
              >
                <div
                  className={`rounded-full flex items-center justify-center text-white font-bold cursor-pointer transition-all duration-200 border-2 border-white ${selectedDriver === location.id && location.type === 'driver'
                      ? 'w-12 h-12 shadow-xl scale-110 ring-4 ring-blue-300'
                      : 'w-10 h-10 shadow-lg hover:scale-110'
                    }`}
                  style={{ backgroundColor: getMarkerColor(location.type, location.status) }}
                >
                  <span className={selectedDriver === location.id && location.type === 'driver' ? 'text-xl' : 'text-lg'}>
                    {getMarkerIcon(location.type)}
                  </span>
                </div>
              </Marker>
            ))}

            {/* Popup for selected location */}
            {selectedLocation && (
              <Popup
                longitude={selectedLocation.lng}
                latitude={selectedLocation.lat}
                anchor="bottom"
                onClose={() => setSelectedLocation(null)}
                className="z-50"
              >
                <div className="p-4 min-w-[220px] bg-white rounded-lg shadow-lg border-0">
                  <h3 className="font-bold text-gray-900 mb-1">{selectedLocation.title}</h3>
                  <p className="text-sm text-gray-600 mb-2">{selectedLocation.description}</p>
                  {selectedLocation.status && (
                    <Badge className={`${getStatusColor(selectedLocation.status)} text-xs px-2 py-1`}>
                      {selectedLocation.status}
                    </Badge>
                  )}
                </div>
              </Popup>
            )}
          </Map>
        </div>

        {/* Right Sidebar - Compact Stats */}
        <div className="w-80 bg-gray-50 border-l border-gray-200 flex flex-col h-full">{/* Quick Stats Row */}
          <div className="p-3 bg-white border-b border-gray-200">
            <div className="grid grid-cols-2 gap-3">
              <div className="relative overflow-hidden p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
                <div className="absolute top-0 right-0 w-12 h-12 bg-white/10 rounded-full -mr-6 -mt-6"></div>
                <div className="relative z-10">
                  <div className="flex items-center justify-center mb-2">
                    <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                      <Truck className="h-4 w-4 text-white" />
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-white">{locations.filter(l => l.type === 'driver').length}</div>
                    <div className="text-xs text-blue-100 font-medium">Active Drivers</div>
                    <div className="text-xs text-blue-100 mt-1">
                      {locations.filter(l => l.type === 'driver' && l.status === 'in-progress').length} active now
                    </div>
                  </div>
                </div>
              </div>
              <div className="relative overflow-hidden p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg">
                <div className="absolute top-0 right-0 w-12 h-12 bg-white/10 rounded-full -mr-6 -mt-6"></div>
                <div className="relative z-10">
                  <div className="flex items-center justify-center mb-2">
                    <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                      <Package className="h-4 w-4 text-white" />
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-white">{locations.filter(l => l.type === 'customer').length}</div>
                    <div className="text-xs text-green-100 font-medium">Total Orders</div>
                    <div className="text-xs text-green-100 mt-1">
                      {locations.filter(l => l.type === 'customer' && l.status === 'completed').length} completed
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Live Status Indicators */}
          <div className="p-3 border-b border-gray-200">
            <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              Live Status
            </h3>
            <div className="space-y-2">
              <div className="p-2.5 bg-gradient-to-r from-green-500 to-green-600 rounded-lg border-0 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Real-time updates</span>
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
                    <span className="text-xs text-white font-bold">Active</span>
                  </div>
                </div>
              </div>
              <div className="p-2.5 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-lg border-0 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Avg ETA</span>
                  <span className="text-xs font-bold text-white">23 min</span>
                </div>
              </div>
            </div>
          </div>

          {/* Efficiency Metrics */}
          <div className="p-3 border-b border-gray-200">
            <h3 className="text-sm font-bold text-gray-900 mb-3">Performance Metrics</h3>
            <div className="space-y-2">
              <div className="p-2.5 bg-gradient-to-r from-green-500 to-green-600 rounded-lg border-0 shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-white rounded-full opacity-80"></div>
                    <span className="text-xs font-bold text-white">Fuel Savings</span>
                  </div>
                  <span className="text-sm font-bold text-white">18%</span>
                </div>
              </div>
              <div className="p-2.5 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg border-0 shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-white rounded-full opacity-80"></div>
                    <span className="text-xs font-bold text-white">Time Optimized</span>
                  </div>
                  <span className="text-sm font-bold text-white">24%</span>
                </div>
              </div>
              <div className="p-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-lg border-0 shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-white rounded-full opacity-80"></div>
                    <span className="text-xs font-bold text-white">CO2 Reduced</span>
                  </div>
                  <span className="text-sm font-bold text-white">15%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Driver List */}
          <div className="p-3 flex-1 flex flex-col min-h-0">
            <h3 className="text-sm font-bold text-gray-900 mb-2">Active Drivers</h3>
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-0" style={{ maxHeight: '200px' }}>
              {locations.filter(l => l.type === 'driver').map((driver) => (
                <div
                  key={driver.id}
                  onClick={() => focusOnDriver(driver)}
                  className={`p-2 rounded-lg shadow-sm border transition-all duration-200 cursor-pointer ${selectedDriver === driver.id
                      ? 'bg-gradient-to-r from-blue-50 to-blue-100 border-blue-300 shadow-md'
                      : 'bg-white border-gray-200 hover:shadow-md hover:border-blue-300'
                    }`}
                >
                  <div className="flex items-center gap-2">
                    {/* Modern Compact Avatar */}
                    <div className="relative flex-shrink-0">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center shadow-sm transition-all duration-200 ${selectedDriver === driver.id
                          ? 'bg-gradient-to-br from-blue-600 to-blue-700 scale-110'
                          : 'bg-gradient-to-br from-blue-500 to-indigo-600'
                        }`}>
                        <User className="h-3.5 w-3.5 text-white" />
                      </div>
                      <div className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-white shadow-sm ${driver.status === 'in-progress' ? 'bg-green-500' :
                          driver.status === 'pending' ? 'bg-yellow-500' : 'bg-red-500'
                        }`}></div>
                    </div>

                    {/* Driver Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className={`text-xs font-bold truncate ${selectedDriver === driver.id ? 'text-blue-900' : 'text-gray-900'
                          }`}>
                          {driver.title}
                        </span>
                        <Badge className={`${getStatusColor(driver.status)} text-xs px-1.5 py-0.5 font-medium flex-shrink-0 ml-1`}>
                          {driver.status === 'in-progress' ? 'Active' : driver.status}
                        </Badge>
                      </div>

                      {/* Compact Status Row */}
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1 text-gray-600 truncate">
                          <Package className="h-2 w-2 text-orange-500 flex-shrink-0" />
                          <span className="truncate">{driver.description}</span>
                        </div>
                        <div className={`flex items-center gap-1 font-medium ml-2 flex-shrink-0 ${selectedDriver === driver.id ? 'text-blue-700' : 'text-blue-600'
                          }`}>
                          <span className="text-xs">
                            {driver.status === 'in-progress' ? '65%' : driver.status === 'pending' ? '0%' : '100%'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
