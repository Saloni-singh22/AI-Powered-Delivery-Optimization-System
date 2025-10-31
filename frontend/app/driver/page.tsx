'use client';

import { useState } from 'react';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '../../components/ui/alert';
import { Progress } from '../../components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import DriverRouteMap from '../../components/driver-route-map';
import {
  MapPin,
  Clock,
  CheckCircle,
  AlertTriangle,
  Phone,
  Navigation as NavigationIcon,
  Truck,
  User,
  Star,
  DollarSign,
  Target,
  Route,
  Package,
  Bell,
  Activity,
  Gauge,
  TrendingUp,
  PlayCircle,
  PauseCircle,
  MessageSquare
} from 'lucide-react';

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

interface DailyStats {
  deliveriesCompleted: number;
  deliveriesTotal: number;
  efficiency: number;
  onTimeRate: number;
  earnings: number;
  totalDistance: number;
  fuelSavings: number;
}

export default function EnhancedDriverDashboard() {
  const [driverInfo] = useState({
    name: 'Rajesh Kumar',
    id: 'DR001',
    vehicle: 'Maruti Suzuki - DL 01 AB 1234',
    shift: '9:00 AM - 5:00 PM',
    status: 'On Route',
    rating: 4.8,
    level: 'Gold Driver'
  });

  const [todayStats, setTodayStats] = useState<DailyStats>({
    deliveriesCompleted: 8,
    deliveriesTotal: 12,
    efficiency: 94,
    onTimeRate: 100,
    earnings: 1250, // In Indian Rupees
    totalDistance: 67.4,
    fuelSavings: 18.2
  });

  const [route, setRoute] = useState<RouteStop[]>([
    {
      id: '1',
      customer: 'Priya Sharma',
      address: 'Connaught Place, New Delhi, 110001',
      timeSlot: '2:00 PM - 4:00 PM',
      status: 'in-progress',
      specialInstructions: 'Ring doorbell twice, fragile items',
      priority: 'high',
      distance: '2.3 km',
      estimatedTime: '8 min'
    },
    {
      id: '2',
      customer: 'Amit Singh',
      address: 'Karol Bagh, New Delhi, 110005',
      timeSlot: '2:30 PM - 4:30 PM',
      status: 'pending',
      specialInstructions: 'Leave at gate if no answer',
      priority: 'normal',
      distance: '3.1 km',
      estimatedTime: '12 min'
    },
    {
      id: '3',
      customer: 'Neha Gupta',
      address: 'Lajpat Nagar, New Delhi, 110024',
      timeSlot: '3:00 PM - 5:00 PM',
      status: 'pending',
      priority: 'normal',
      distance: '1.8 km',
      estimatedTime: '6 min'
    },
    {
      id: '4',
      customer: 'Vikram Mehta',
      address: 'Dwarka, New Delhi, 110075',
      timeSlot: '3:30 PM - 5:30 PM',
      status: 'pending',
      specialInstructions: 'Call before delivery - apartment complex',
      priority: 'low',
      distance: '4.2 km',
      estimatedTime: '15 min'
    }
  ]);

  const [activeTab, setActiveTab] = useState('route');

  const updateStopStatus = (stopId: string, newStatus: RouteStop['status']) => {
    setRoute(route.map(stop =>
      stop.id === stopId ? { ...stop, status: newStatus } : stop
    ));

    // Update stats when completing a delivery
    if (newStatus === 'completed') {
      setTodayStats(prev => ({
        ...prev,
        deliveriesCompleted: prev.deliveriesCompleted + 1,
        earnings: prev.earnings + 150 // In Indian Rupees
      }));
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'in-progress': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'completed': return 'bg-green-100 text-green-800 border-green-300';
      case 'skipped': return 'bg-red-100 text-red-800 border-red-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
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

  const nextStop = route.find(stop => stop.status === 'pending') || route.find(stop => stop.status === 'in-progress');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60 relative overflow-hidden">
      {/* Modern animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-80 h-80 bg-gradient-to-br from-blue-400/10 to-indigo-500/5 rounded-full blur-3xl animate-float"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-gradient-to-br from-emerald-400/8 to-teal-500/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-20 left-1/3 w-72 h-72 bg-gradient-to-br from-purple-400/8 to-violet-500/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }}></div>
        <div className="absolute top-1/3 right-1/4 w-64 h-64 bg-gradient-to-br from-orange-400/8 to-red-400/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '6s' }}></div>
        
        {/* Grid pattern overlay */}
        <div className="absolute inset-0 opacity-[0.02]" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, #3b82f6 1px, transparent 0)`,
          backgroundSize: '50px 50px'
        }}></div>
      </div>

      <div className="relative z-10">
        <div className="max-w-7xl mx-auto px-4 py-6">
          {/* Modern Header Section */}
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              {/* Left side - Driver info and welcome */}
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl shadow-2xl flex items-center justify-center">
                    <Truck className="h-8 w-8 text-white" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  </div>
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                    Welcome back, {driverInfo.name}
                  </h1>
                  <p className="text-gray-600 text-lg mt-1">
                    Ready to make deliveries in Delhi? • {driverInfo.level}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      <span className="text-sm font-semibold text-gray-700">{driverInfo.rating}</span>
                    </div>
                    <span className="text-gray-400">•</span>
                    <span className="text-sm text-gray-600">{driverInfo.id}</span>
                  </div>
                </div>
              </div>

              {/* Right side - Quick status indicators */}
              <div className="flex flex-wrap gap-3">
                <div className="flex items-center gap-2 bg-white/90 backdrop-blur-md rounded-full px-4 py-2 shadow-lg border border-green-200 hover:shadow-xl transition-all duration-300">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-semibold text-gray-700">{driverInfo.status}</span>
                </div>
                <div className="flex items-center gap-2 bg-white/90 backdrop-blur-md rounded-full px-4 py-2 shadow-lg border border-blue-200 hover:shadow-xl transition-all duration-300">
                  <Truck className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-semibold text-gray-700">{driverInfo.vehicle.split(' - ')[1]}</span>
                </div>
                <div className="flex items-center gap-2 bg-white/90 backdrop-blur-md rounded-full px-4 py-2 shadow-lg border border-orange-200 hover:shadow-xl transition-all duration-300">
                  <Clock className="w-4 h-4 text-orange-600" />
                  <span className="text-sm font-semibold text-gray-700">{driverInfo.shift}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Performance Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Deliveries Card */}
            <Card className="border-0 shadow-xl bg-gradient-to-br from-white to-blue-50/50 overflow-hidden relative group hover:shadow-2xl transition-all duration-500 hover:-translate-y-1">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-200/20 to-indigo-200/30 rounded-full -mr-10 -mt-10"></div>
              <CardHeader className="flex flex-row items-center justify-between pb-3 relative z-10">
                <div>
                  <CardTitle className="text-sm font-medium text-gray-600">Today&apos;s Deliveries</CardTitle>
                  <div className="text-3xl font-bold text-gray-900 mt-1">{todayStats.deliveriesCompleted}<span className="text-lg font-medium text-gray-500">/{todayStats.deliveriesTotal}</span></div>
                </div>
                <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg group-hover:shadow-xl transition-all duration-300">
                  <Package className="h-6 w-6 text-white" />
                </div>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="bg-gray-200 rounded-full h-2 mb-3">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-indigo-600 h-2 rounded-full transition-all duration-1000"
                    style={{ width: `${(todayStats.deliveriesCompleted / todayStats.deliveriesTotal) * 100}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-600 flex items-center gap-2">
                  <CheckCircle className="h-3 w-3 text-green-500" />
                  {Math.round((todayStats.deliveriesCompleted / todayStats.deliveriesTotal) * 100)}% complete • {todayStats.deliveriesTotal - todayStats.deliveriesCompleted} remaining
                </p>
              </CardContent>
            </Card>

            {/* Earnings Card */}
            <Card className="border-0 shadow-xl bg-gradient-to-br from-white to-emerald-50/50 overflow-hidden relative group hover:shadow-2xl transition-all duration-500 hover:-translate-y-1">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-green-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-emerald-200/20 to-green-200/30 rounded-full -mr-10 -mt-10"></div>
              <CardHeader className="flex flex-row items-center justify-between pb-3 relative z-10">
                <div>
                  <CardTitle className="text-sm font-medium text-gray-600">Today&apos;s Earnings</CardTitle>
                  <div className="text-3xl font-bold text-gray-900 mt-1">₹{todayStats.earnings.toLocaleString()}</div>
                </div>
                <div className="p-3 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl shadow-lg group-hover:shadow-xl transition-all duration-300">
                  <DollarSign className="h-6 w-6 text-white" />
                </div>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="flex items-center gap-2 text-xs text-gray-600 mb-1">
                  <TrendingUp className="h-3 w-3 text-green-500" />
                  <span>+12% from yesterday</span>
                </div>
                <p className="text-xs text-gray-500">
                  Hourly rate: ₹{Math.round(todayStats.earnings / 8)} • Target: ₹1,500
                </p>
              </CardContent>
            </Card>

            {/* Efficiency Card */}
            <Card className="border-0 shadow-xl bg-gradient-to-br from-white to-purple-50/50 overflow-hidden relative group hover:shadow-2xl transition-all duration-500 hover:-translate-y-1">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-violet-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-purple-200/20 to-violet-200/30 rounded-full -mr-10 -mt-10"></div>
              <CardHeader className="flex flex-row items-center justify-between pb-3 relative z-10">
                <div>
                  <CardTitle className="text-sm font-medium text-gray-600">Efficiency Score</CardTitle>
                  <div className="text-3xl font-bold text-gray-900 mt-1">{todayStats.efficiency}<span className="text-lg font-medium text-gray-500">%</span></div>
                </div>
                <div className="p-3 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl shadow-lg group-hover:shadow-xl transition-all duration-300">
                  <Gauge className="h-6 w-6 text-white" />
                </div>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="flex items-center gap-2 text-xs text-gray-600 mb-1">
                  <Star className="h-3 w-3 text-yellow-500 fill-current" />
                  <span>{driverInfo.level} • Rating: {driverInfo.rating}/5.0</span>
                </div>
                <p className="text-xs text-gray-500">
                  Performance tier: Top 15%
                </p>
              </CardContent>
            </Card>

            {/* On-Time Rate Card */}
            <Card className="border-0 shadow-xl bg-gradient-to-br from-white to-orange-50/50 overflow-hidden relative group hover:shadow-2xl transition-all duration-500 hover:-translate-y-1">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-orange-200/20 to-red-200/30 rounded-full -mr-10 -mt-10"></div>
              <CardHeader className="flex flex-row items-center justify-between pb-3 relative z-10">
                <div>
                  <CardTitle className="text-sm font-medium text-gray-600">On-Time Rate</CardTitle>
                  <div className="text-3xl font-bold text-gray-900 mt-1">{todayStats.onTimeRate}<span className="text-lg font-medium text-gray-500">%</span></div>
                </div>
                <div className="p-3 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl shadow-lg group-hover:shadow-xl transition-all duration-300">
                  <Clock className="h-6 w-6 text-white" />
                </div>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="flex items-center gap-2 text-xs text-gray-600 mb-1">
                  <CheckCircle className="h-3 w-3 text-green-500" />
                  <span>Perfect record!</span>
                </div>
                <p className="text-xs text-gray-500">
                  Streak: 23 days • Best: 45 days
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Next Stop Alert - Enhanced */}
          {nextStop && (
            <Alert className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 backdrop-blur-md shadow-xl rounded-2xl border border-blue-200/50 mb-8 hover:shadow-2xl transition-all duration-300">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
                  <NavigationIcon className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1">
                  <AlertTitle className="text-lg font-bold text-gray-900 mb-2">Next Stop: {nextStop.customer}</AlertTitle>
                  <AlertDescription className="text-gray-700">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-blue-600" />
                        <span className="font-medium">{nextStop.address}</span>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="flex items-center gap-1">
                          <Route className="h-4 w-4 text-emerald-600" />
                          {nextStop.distance} away
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4 text-orange-600" />
                          {nextStop.estimatedTime} drive
                        </span>
                      </div>
                    </div>
                    {nextStop.specialInstructions && (
                      <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                        <span className="text-amber-600 text-sm">📝</span>
                        <span className="text-sm text-amber-800 font-medium">{nextStop.specialInstructions}</span>
                      </div>
                    )}
                  </AlertDescription>
                </div>
                <div className="flex gap-2">
                  {nextStop.status === 'pending' && (
                    <Button
                      size="sm"
                      onClick={() => updateStopStatus(nextStop.id, 'in-progress')}
                      className="bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white font-medium shadow-lg transition-all duration-200"
                    >
                      <PlayCircle className="h-4 w-4 mr-2" />
                      Start
                    </Button>
                  )}
                  <Button size="sm" variant="outline" className="border-blue-300 text-blue-600 hover:bg-blue-50">
                    <NavigationIcon className="h-4 w-4 mr-2" />
                    Navigate
                  </Button>
                </div>
              </div>
            </Alert>
          )}

          {/* Modern Tab Navigation */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
            <TabsList className="grid w-full grid-cols-3 bg-white/90 backdrop-blur-md border border-gray-200 rounded-2xl p-1 shadow-lg">
              <TabsTrigger 
                value="route" 
                className="data-[state=active]:bg-blue-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300 rounded-xl font-medium"
              >
                <Route className="h-4 w-4 mr-2" />
                My Route
              </TabsTrigger>
              <TabsTrigger 
                value="stats" 
                className="data-[state=active]:bg-blue-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300 rounded-xl font-medium"
              >
                <Activity className="h-4 w-4 mr-2" />
                Performance
              </TabsTrigger>
              <TabsTrigger 
                value="support" 
                className="data-[state=active]:bg-blue-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300 rounded-xl font-medium"
              >
                <MessageSquare className="h-4 w-4 mr-2" />
                Support
              </TabsTrigger>
            </TabsList>

            <TabsContent value="route" className="space-y-6">
              {/* Route Summary - More Compact */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white/90 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <MapPin className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-medium">Total Stops</p>
                      <p className="text-xl font-bold text-gray-900">{route.length}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white/90 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-medium">Completed</p>
                      <p className="text-xl font-bold text-gray-900">{route.filter(s => s.status === 'completed').length}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white/90 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-orange-100 rounded-lg">
                      <Clock className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-medium">Remaining</p>
                      <p className="text-xl font-bold text-gray-900">{route.filter(s => s.status === 'pending').length}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white/90 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Route className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-medium">Distance</p>
                      <p className="text-xl font-bold text-gray-900">{route.reduce((total, stop) => total + parseFloat(stop.distance), 0).toFixed(1)}<span className="text-sm font-medium text-gray-500">km</span></p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Main Route Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Route List - 2/3 width */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Route className="h-5 w-5 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Today&apos;s Route</h3>
                    <Badge className="bg-blue-100 text-blue-800 border-blue-200 px-3 py-1 font-medium">
                      {route.filter(s => s.status === 'completed').length} of {route.length} completed
                    </Badge>
                  </div>

                  <div className="space-y-3">
                    {route.map((stop, index) => (
                      <Card key={stop.id} className="border-0 shadow-lg bg-white/95 backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-4">
                            {/* Stop Number */}
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shadow-md ${
                              stop.status === 'completed' 
                                ? 'bg-green-500 text-white' 
                                : stop.status === 'in-progress'
                                ? 'bg-blue-500 text-white'
                                : 'bg-gray-200 text-gray-700'
                            }`}>
                              {stop.status === 'completed' ? <CheckCircle className="h-5 w-5" /> : index + 1}
                            </div>

                            {/* Stop Info */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-bold text-gray-900 truncate">{stop.customer}</h4>
                                <Badge className={`${getPriorityColor(stop.priority)} text-xs px-2 py-0.5`}>
                                  {stop.priority}
                                </Badge>
                                <Badge className={`${getStatusColor(stop.status)} text-xs px-2 py-0.5`}>
                                  {stop.status.replace('-', ' ')}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600 truncate flex items-center gap-1">
                                <MapPin className="h-3 w-3 flex-shrink-0" />
                                {stop.address}
                              </p>
                              <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {stop.timeSlot}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Route className="h-3 w-3" />
                                  {stop.distance}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Target className="h-3 w-3" />
                                  {stop.estimatedTime}
                                </span>
                              </div>
                              {stop.specialInstructions && (
                                <div className="mt-2 p-2 bg-amber-50 border border-amber-200 rounded text-xs text-amber-800">
                                  📝 {stop.specialInstructions}
                                </div>
                              )}
                            </div>

                            {/* Actions */}
                            <div className="flex flex-col gap-2">
                              {stop.status === 'pending' && (
                                <Button
                                  size="sm"
                                  onClick={() => updateStopStatus(stop.id, 'in-progress')}
                                  className="bg-blue-500 hover:bg-blue-600 text-white text-xs px-3 py-1.5"
                                >
                                  <PlayCircle className="h-3 w-3 mr-1" />
                                  Start
                                </Button>
                              )}
                              {stop.status === 'in-progress' && (
                                <Button
                                  size="sm"
                                  onClick={() => updateStopStatus(stop.id, 'completed')}
                                  className="bg-green-500 hover:bg-green-600 text-white text-xs px-3 py-1.5"
                                >
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  Complete
                                </Button>
                              )}
                              <div className="flex gap-1">
                                <Button size="sm" variant="outline" className="text-xs px-2 py-1 border-blue-300 text-blue-600 hover:bg-blue-50">
                                  <Phone className="h-3 w-3" />
                                </Button>
                                <Button size="sm" variant="outline" className="text-xs px-2 py-1 border-purple-300 text-purple-600 hover:bg-purple-50">
                                  <NavigationIcon className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* Sidebar - 1/3 width */}
                <div className="space-y-6">
                  {/* Route Map */}
                  <DriverRouteMap route={route} />

                  {/* Quick Actions */}
                  <Card className="border-0 shadow-lg bg-white/95 backdrop-blur-sm">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg font-bold text-gray-900 flex items-center gap-2">
                        <Target className="h-5 w-5 text-blue-600" />
                        Quick Actions
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <Button className="w-full justify-start bg-green-500 hover:bg-green-600 text-white">
                        <PlayCircle className="h-4 w-4 mr-2" />
                        Start Next Delivery
                      </Button>
                      <Button className="w-full justify-start" variant="outline">
                        <Phone className="h-4 w-4 mr-2" />
                        Call Dispatcher
                      </Button>
                      <Button className="w-full justify-start" variant="outline">
                        <AlertTriangle className="h-4 w-4 mr-2" />
                        Report Issue
                      </Button>
                      <Button className="w-full justify-start" variant="outline">
                        <PauseCircle className="h-4 w-4 mr-2" />
                        Take Break
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="stats" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Performance Metrics */}
                <Card className="border-0 shadow-xl bg-white/95 backdrop-blur-sm">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-3 text-xl text-gray-900">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Activity className="h-6 w-6 text-blue-600" />
                      </div>
                      Performance Overview
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-semibold text-gray-700">Completion Rate</span>
                          <span className="text-lg font-bold text-green-600">{Math.round((todayStats.deliveriesCompleted / todayStats.deliveriesTotal) * 100)}%</span>
                        </div>
                        <Progress value={(todayStats.deliveriesCompleted / todayStats.deliveriesTotal) * 100} className="h-3" />
                        <p className="text-xs text-gray-500 mt-1">{todayStats.deliveriesCompleted} of {todayStats.deliveriesTotal} deliveries completed</p>
                      </div>

                      <div className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-semibold text-gray-700">Efficiency Score</span>
                          <span className="text-lg font-bold text-blue-600">{todayStats.efficiency}%</span>
                        </div>
                        <Progress value={todayStats.efficiency} className="h-3" />
                        <p className="text-xs text-gray-500 mt-1">Based on route optimization and timing</p>
                      </div>

                      <div className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-semibold text-gray-700">On-Time Rate</span>
                          <span className="text-lg font-bold text-purple-600">{todayStats.onTimeRate}%</span>
                        </div>
                        <Progress value={todayStats.onTimeRate} className="h-3" />
                        <p className="text-xs text-gray-500 mt-1">Perfect record maintained</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Daily Summary */}
                <Card className="border-0 shadow-xl bg-white/95 backdrop-blur-sm">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-3 text-xl text-gray-900">
                      <div className="p-2 bg-emerald-100 rounded-lg">
                        <Target className="h-6 w-6 text-emerald-600" />
                      </div>
                      Daily Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 gap-4">
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Route className="h-5 w-5 text-blue-600" />
                          <span className="text-sm font-semibold text-gray-700">Total Distance</span>
                        </div>
                        <span className="text-lg font-bold text-blue-600">{todayStats.totalDistance} km</span>
                      </div>
                      
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Gauge className="h-5 w-5 text-green-600" />
                          <span className="text-sm font-semibold text-gray-700">Fuel Savings</span>
                        </div>
                        <span className="text-lg font-bold text-green-600">{todayStats.fuelSavings}%</span>
                      </div>
                      
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Star className="h-5 w-5 text-yellow-600" />
                          <span className="text-sm font-semibold text-gray-700">Driver Rating</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="h-5 w-5 text-yellow-500 fill-current" />
                          <span className="text-lg font-bold text-yellow-600">{driverInfo.rating}</span>
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <User className="h-5 w-5 text-blue-600" />
                          <span className="text-sm font-semibold text-gray-700">Driver Level</span>
                        </div>
                        <span className="text-lg font-bold text-blue-600">{driverInfo.level}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="support" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Quick Actions */}
                <Card className="border-0 shadow-xl bg-white/95 backdrop-blur-sm">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-3 text-xl text-gray-900">
                      <div className="p-2 bg-orange-100 rounded-lg">
                        <Bell className="h-6 w-6 text-orange-600" />
                      </div>
                      Quick Actions
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Button className="w-full justify-start h-12 bg-red-500 hover:bg-red-600 text-white font-medium shadow-lg transition-all duration-300 hover:scale-105">
                      <AlertTriangle className="h-5 w-5 mr-3" />
                      Report Issue
                    </Button>
                    <Button className="w-full justify-start h-12 bg-blue-500 hover:bg-blue-600 text-white font-medium shadow-lg transition-all duration-300 hover:scale-105">
                      <MessageSquare className="h-5 w-5 mr-3" />
                      Contact Dispatcher
                    </Button>
                    <Button className="w-full justify-start h-12 bg-purple-500 hover:bg-purple-600 text-white font-medium shadow-lg transition-all duration-300 hover:scale-105">
                      <Phone className="h-5 w-5 mr-3" />
                      Emergency Support
                    </Button>
                    <Button className="w-full justify-start h-12 bg-teal-500 hover:bg-teal-600 text-white font-medium shadow-lg transition-all duration-300 hover:scale-105">
                      <PauseCircle className="h-5 w-5 mr-3" />
                      Take Break
                    </Button>
                  </CardContent>
                </Card>

                {/* Driver Profile */}
                <Card className="border-0 shadow-xl bg-white/95 backdrop-blur-sm">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-3 text-xl text-gray-900">
                      <div className="p-2 bg-indigo-100 rounded-lg">
                        <User className="h-6 w-6 text-indigo-600" />
                      </div>
                      Driver Profile
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="text-center">
                      <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                        <User className="h-10 w-10 text-white" />
                      </div>
                      <h3 className="font-bold text-xl text-gray-800">{driverInfo.name}</h3>
                      <p className="text-sm text-gray-600 font-medium">{driverInfo.id}</p>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm font-semibold text-gray-700">Vehicle</span>
                        <span className="text-sm font-medium text-gray-900">{driverInfo.vehicle.split(' - ')[0]}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm font-semibold text-gray-700">License Plate</span>
                        <span className="text-sm font-medium text-gray-900">{driverInfo.vehicle.split(' - ')[1]}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm font-semibold text-gray-700">Shift</span>
                        <span className="text-sm font-medium text-gray-900">{driverInfo.shift}</span>
                      </div>
                    </div>
                    
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="flex items-center justify-center gap-2 mb-2">
                        <Star className="h-6 w-6 text-yellow-500 fill-current" />
                        <span className="text-xl font-bold text-yellow-600">{driverInfo.rating}</span>
                      </div>
                      <p className="text-base text-blue-700 font-bold">{driverInfo.level}</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
