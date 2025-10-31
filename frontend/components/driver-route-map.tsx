'use client';

import { useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { MapPin, Navigation, Clock, Route, Truck } from 'lucide-react';

interface RouteStop {
    id: string;
    customer: string;
    address: string;
    timeSlot: string;
    status: 'pending' | 'in-progress' | 'completed' | 'skipped';
    specialInstructions?: string;
    priority: 'low' | 'normal' | 'high';
    distance: string;
    estimatedTime: string;
}

interface DriverRouteMapProps {
    route: RouteStop[];
    className?: string;
}

export default function DriverRouteMap({ route, className = '' }: DriverRouteMapProps) {
    const mapRef = useRef<HTMLDivElement>(null);
    const [selectedStop, setSelectedStop] = useState<RouteStop | null>(null);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending': return { bg: 'bg-yellow-500', text: 'text-yellow-800', border: 'border-yellow-400' };
            case 'in-progress': return { bg: 'bg-blue-500', text: 'text-blue-800', border: 'border-blue-400' };
            case 'completed': return { bg: 'bg-green-500', text: 'text-green-800', border: 'border-green-400' };
            case 'skipped': return { bg: 'bg-gray-500', text: 'text-gray-800', border: 'border-gray-400' };
            default: return { bg: 'bg-gray-500', text: 'text-gray-800', border: 'border-gray-400' };
        }
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'high': return 'bg-red-100 text-red-800 border-red-300';
            case 'normal': return 'bg-blue-100 text-blue-800 border-blue-300';
            case 'low': return 'bg-gray-100 text-gray-800 border-gray-300';
            default: return 'bg-gray-100 text-gray-800 border-gray-300';
        }
    };

    return (
        <div className={`${className}`}>
            <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-md overflow-hidden relative ring-1 ring-white/30 hover:shadow-3xl transition-all duration-300 h-full">
                <div className="absolute inset-0 bg-gradient-to-br from-green-50/60 via-emerald-50/40 to-teal-50/30"></div>
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-200/20 to-emerald-200/20 rounded-full -mr-16 -mt-16"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-br from-teal-200/20 to-green-200/20 rounded-full -ml-12 -mb-12"></div>

                <CardHeader className="relative z-10 pb-4">
                    <CardTitle className="flex items-center gap-3 text-xl text-gray-800">
                        <div className="p-2 bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg shadow-lg">
                            <Navigation className="h-6 w-6 text-white" />
                        </div>
                        Route Map
                    </CardTitle>
                    <p className="text-gray-600 text-sm">
                        Interactive delivery route with all stops marked
                    </p>
                </CardHeader>

                <CardContent className="relative z-10 p-6">
                    {/* Map Container */}
                    <div className="relative bg-gradient-to-br from-emerald-100 to-teal-100 rounded-xl shadow-inner border-2 border-emerald-200/50 overflow-hidden">
                        <div
                            ref={mapRef}
                            className="w-full h-96 bg-gradient-to-br from-emerald-50 to-teal-50 relative overflow-hidden"
                        >
                            {/* Map Background Pattern */}
                            <div className="absolute inset-0 opacity-20">
                                <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(16,185,129,0.3)_1px,transparent_0)] bg-[size:20px_20px]"></div>
                                <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(16,185,129,0.1)_25%,transparent_25%,transparent_75%,rgba(16,185,129,0.1)_75%)] bg-[size:40px_40px]"></div>
                            </div>

                            {/* Route Line */}
                            <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }}>
                                <defs>
                                    <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                        <stop offset="0%" stopColor="#10B981" />
                                        <stop offset="50%" stopColor="#059669" />
                                        <stop offset="100%" stopColor="#047857" />
                                    </linearGradient>
                                </defs>
                                {route.map((stop, index) => {
                                    if (index === route.length - 1) return null;
                                    const startX = 50 + (index * 120) % 300;
                                    const startY = 80 + (index * 60) % 240;
                                    const endX = 50 + ((index + 1) * 120) % 300;
                                    const endY = 80 + ((index + 1) * 60) % 240;

                                    return (
                                        <line
                                            key={`route-${index}`}
                                            x1={startX}
                                            y1={startY}
                                            x2={endX}
                                            y2={endY}
                                            stroke="url(#routeGradient)"
                                            strokeWidth="4"
                                            strokeDasharray="8,4"
                                            className="animate-pulse"
                                        />
                                    );
                                })}
                            </svg>

                            {/* Starting Point - Walmart Store */}
                            <div className="absolute top-4 left-4 flex items-center gap-2 bg-walmart-blue text-white px-3 py-2 rounded-full shadow-lg text-sm font-bold border-2 border-white">
                                <div className="w-3 h-3 bg-walmart-yellow rounded-full animate-pulse"></div>
                                <span>Walmart Store</span>
                            </div>

                            {/* Delivery Stops */}
                            {route.map((stop, index) => {
                                const x = 50 + (index * 120) % 300;
                                const y = 80 + (index * 60) % 240;
                                const statusColor = getStatusColor(stop.status);

                                return (
                                    <div
                                        key={stop.id}
                                        className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                                        style={{ left: `${x}px`, top: `${y}px` }}
                                        onClick={() => setSelectedStop(selectedStop?.id === stop.id ? null : stop)}
                                    >
                                        {/* Stop Marker */}
                                        <div className={`relative w-12 h-12 ${statusColor.bg} rounded-full shadow-xl border-4 border-white flex items-center justify-center group-hover:scale-110 transition-all duration-300`}>
                                            <span className="text-white font-bold text-sm">{index + 1}</span>
                                            {stop.status === 'in-progress' && (
                                                <div className="absolute -inset-2 bg-blue-400 rounded-full animate-ping opacity-75"></div>
                                            )}
                                        </div>

                                        {/* Stop Info Popup */}
                                        {selectedStop?.id === stop.id && (
                                            <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 bg-white rounded-lg shadow-2xl p-4 border border-gray-200 min-w-64 z-10">
                                                <div className="space-y-2">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                                        <h4 className="font-bold text-gray-900">{stop.customer}</h4>
                                                    </div>
                                                    <p className="text-gray-600 text-sm flex items-start gap-2">
                                                        <MapPin className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                                                        {stop.address}
                                                    </p>
                                                    <div className="flex items-center gap-2">
                                                        <Clock className="h-4 w-4 text-gray-400" />
                                                        <span className="text-gray-700 text-sm">{stop.timeSlot}</span>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <Badge className={`${getPriorityColor(stop.priority)} text-xs px-2 py-1`}>
                                                            {stop.priority}
                                                        </Badge>
                                                        <Badge className={`${statusColor.text} ${statusColor.border} text-xs px-2 py-1 bg-white border`}>
                                                            {stop.status}
                                                        </Badge>
                                                    </div>
                                                    {stop.specialInstructions && (
                                                        <div className="pt-2 border-t border-gray-200">
                                                            <p className="text-xs text-gray-600 font-medium">Special Instructions:</p>
                                                            <p className="text-xs text-gray-700 mt-1">{stop.specialInstructions}</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}

                            {/* Current Driver Position */}
                            <div className="absolute top-20 left-20 animate-bounce">
                                <div className="relative">
                                    <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-full shadow-lg border-2 border-white flex items-center justify-center">
                                        <Truck className="h-4 w-4 text-white" />
                                    </div>
                                    <div className="absolute -inset-2 bg-blue-400 rounded-full animate-ping opacity-50"></div>
                                    <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white px-2 py-1 rounded text-xs font-bold whitespace-nowrap">
                                        Your Location
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Route Summary */}
                    <div className="mt-6 grid grid-cols-2 gap-4">
                        <div className="bg-white/70 rounded-lg p-4 shadow-sm border border-emerald-200/50">
                            <div className="flex items-center gap-2 mb-2">
                                <Route className="h-5 w-5 text-emerald-600" />
                                <span className="text-sm font-semibold text-gray-700">Total Distance</span>
                            </div>
                            <p className="text-2xl font-bold text-emerald-600">
                                {route.reduce((total, stop) => total + parseFloat(stop.distance), 0).toFixed(1)} km
                            </p>
                        </div>

                        <div className="bg-white/70 rounded-lg p-4 shadow-sm border border-emerald-200/50">
                            <div className="flex items-center gap-2 mb-2">
                                <Clock className="h-5 w-5 text-emerald-600" />
                                <span className="text-sm font-semibold text-gray-700">Est. Time</span>
                            </div>
                            <p className="text-2xl font-bold text-emerald-600">
                                {Math.round(route.reduce((total, stop) => total + parseFloat(stop.estimatedTime), 0))} min
                            </p>
                        </div>
                    </div>

                    {/* Map Legend */}
                    <div className="mt-4 p-4 bg-white/70 rounded-lg border border-emerald-200/50">
                        <h4 className="font-semibold text-gray-800 mb-3 text-sm">Legend</h4>
                        <div className="flex flex-wrap gap-4 text-xs">
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-yellow-500 rounded-full border-2 border-white"></div>
                                <span>Pending</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white"></div>
                                <span>In Progress</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                                <span>Completed</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-blue-600 rounded-full border-2 border-white"></div>
                                <span>Driver Location</span>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
