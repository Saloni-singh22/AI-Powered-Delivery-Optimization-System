'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '../../components/ui/alert';
import { Progress } from '../../components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';

import LiveMap from '../../components/live-map';
import {
  Truck,
  MapPin,
  Clock,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Users,
  BarChart3,
  RefreshCw,
  Bell,
  Activity,
  Target,
  Sparkles,
  Brain,
  Globe,
  Gauge,
  TrendingDown,
  Star,
  Cpu,
  BarChart,
  CheckCircle,
  Package,
  Timer,
  Download,
} from 'lucide-react';

interface Order {
  id: string;
  customer: string;
  address: string;
  status: 'pending' | 'assigned' | 'in-progress' | 'delivered';
  driver?: string;
  eta?: string;
  priority: 'low' | 'normal' | 'high';
  timestamp: string;
}

interface Driver {
  id: string;
  name: string;
  status: 'available' | 'busy' | 'offline';
  location: string;
  ordersAssigned: number;
  efficiency: number;
  vehicle: string;
  eta?: string;
}

interface Metrics {
  totalOrders: number;
  completedOrders: number;
  activeDrivers: number;
  avgDeliveryTime: number;
  efficiency: number;
  hourlyRate: number;
  onTimeRate: number;
  fuelSavings: number;
  co2Reduction: number;
}

export default function EnhancedDispatcherDashboard() {
  const [currentTime, setCurrentTime] = useState('');
  const [orders, setOrders] = useState<Order[]>([
    {
      id: '001',
      customer: 'Priya Sharma',
      address: 'Connaught Place, New Delhi, 110001',
      status: 'assigned',
      driver: 'Rajesh Kumar',
      eta: '2:30 PM',
      priority: 'high',
      timestamp: '2:15 PM'
    },
    {
      id: '002',
      customer: 'Amit Singh',
      address: 'Karol Bagh, New Delhi, 110005',
      status: 'in-progress',
      driver: 'Sunita Devi',
      eta: '3:15 PM',
      priority: 'normal',
      timestamp: '1:45 PM'
    },
    {
      id: '003',
      customer: 'Neha Gupta',
      address: 'Lajpat Nagar, New Delhi, 110024',
      status: 'pending',
      priority: 'normal',
      timestamp: '2:20 PM'
    },
    {
      id: '004',
      customer: 'Vikram Mehta',
      address: 'Dwarka, New Delhi, 110075',
      status: 'delivered',
      driver: 'Ravi Sharma',
      priority: 'low',
      timestamp: '1:30 PM'
    }
  ]);

  const [drivers] = useState<Driver[]>([
    {
      id: '1',
      name: 'Rajesh Kumar',
      status: 'busy',
      location: 'Connaught Place',
      ordersAssigned: 3,
      efficiency: 94,
      vehicle: 'Van #101',
      eta: '2:30 PM'
    },
    {
      id: '2',
      name: 'Sunita Devi',
      status: 'busy',
      location: 'Karol Bagh',
      ordersAssigned: 2,
      efficiency: 97,
      vehicle: 'Van #102',
      eta: '3:15 PM'
    },
    {
      id: '3',
      name: 'Ravi Sharma',
      status: 'available',
      location: 'Lajpat Nagar',
      ordersAssigned: 0,
      efficiency: 89,
      vehicle: 'Van #103'
    },
    {
      id: '4',
      name: 'Kavita Patel',
      status: 'busy',
      location: 'Dwarka',
      ordersAssigned: 4,
      efficiency: 92,
      vehicle: 'Van #104',
      eta: '4:00 PM'
    }
  ]);

  const [metrics, setMetrics] = useState<Metrics>({
    totalOrders: 52,
    completedOrders: 38,
    activeDrivers: 4,
    avgDeliveryTime: 28,
    efficiency: 78,
    hourlyRate: 3580, // In Indian Rupees
    onTimeRate: 94.2,
    fuelSavings: 23.7,
    co2Reduction: 15.4
  });

  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationMessage, setOptimizationMessage] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [progressAnimation, setProgressAnimation] = useState(0);
  const searchParams = useSearchParams();

  // Update time on client side to avoid hydration mismatch
  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(new Date().toLocaleTimeString());
    };

    updateTime(); // Set initial time
    const interval = setInterval(updateTime, 1000); // Update every second

    return () => clearInterval(interval);
  }, []);

  // Animate progress bars on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setProgressAnimation((metrics.completedOrders / metrics.totalOrders) * 100);
    }, 500);

    return () => clearTimeout(timer);
  }, [metrics.completedOrders, metrics.totalOrders]);

  // Simulate real-time progress updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate occasional order completion
      if (Math.random() > 0.95) { // 5% chance every 5 seconds
        setMetrics(prev => ({
          ...prev,
          completedOrders: Math.min(prev.completedOrders + 1, prev.totalOrders),
        }));
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && ['overview', 'orders', 'drivers', 'map', 'analytics'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const triggerOptimization = async (type: string) => {
    console.log('Triggering optimization:', type);
    setIsOptimizing(true);
    setOptimizationMessage(`🧠 ${type} detected - Neo4j recalculating all connected routes...`);

    // Simulate AI optimization
    setTimeout(() => {
      console.log('Setting optimization complete message');
      setOptimizationMessage('⚡ Optimization complete - 52 routes updated in 0.3 seconds');
      setMetrics(prevMetrics => ({
        ...prevMetrics,
        totalOrders: 52,
        completedOrders: 42,
        avgDeliveryTime: 22,
        efficiency: 97,
        hourlyRate: 4100, // In Indian Rupees
        onTimeRate: 98.7,
        fuelSavings: 28.3,
        co2Reduction: 18.9
      }));

      // Update orders using functional update to avoid stale closure
      setOrders(currentOrders => {
        console.log('Updating orders, current orders:', currentOrders);
        return currentOrders.map(order =>
          order.id === '003'
            ? { ...order, status: 'assigned', driver: 'Ravi Sharma', eta: '2:45 PM' }
            : order
        );
      });
    }, 2000);

    setTimeout(() => {
      console.log('Clearing optimization state');
      setIsOptimizing(false);
      setOptimizationMessage('');
    }, 4000);
  };

  const getDriverStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800 border-green-300';
      case 'busy': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'offline': return 'bg-red-100 text-red-800 border-red-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-walmart-blue/5 relative overflow-hidden">
      {/* Premium Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Floating Geometric Shapes */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-br from-walmart-blue/10 to-walmart-navy/5 rounded-full blur-3xl animate-float"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-gradient-to-br from-walmart-yellow/10 to-walmart-orange/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-20 left-1/3 w-80 h-80 bg-gradient-to-br from-walmart-blue/8 to-transparent rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }}></div>
        <div className="absolute top-1/3 right-1/4 w-64 h-64 bg-gradient-to-br from-walmart-orange/8 to-walmart-yellow/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '6s' }}></div>

        {/* Grid Pattern Overlay */}
        <div className="absolute inset-0 opacity-[0.02]" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, #0071ce 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      <div className="relative z-10">
        <div className="container mx-auto px-6 py-8 space-y-8">
          {/* Hero Header Section */}
          <div className="text-center space-y-6 mb-12">
            <div className="flex justify-center items-center gap-4 mb-6">
              <div className="relative">
                <div className="p-4 bg-gradient-to-br from-walmart-blue to-walmart-navy rounded-2xl shadow-2xl">
                  <Brain className="h-12 w-12 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-walmart-yellow rounded-full animate-pulse"></div>
              </div>
              <div className="text-left">
                <h1 className="text-5xl font-black walmart-text-gradient tracking-tight">
                  Walmart Spark AI
                </h1>
                <p className="text-xl text-gray-700 font-medium">
                  Last-Mile Delivery Intelligence Center
                </p>
              </div>
            </div>

            <div className="flex justify-center items-center gap-6 flex-wrap">
              <div className="flex items-center gap-2 bg-white/95 backdrop-blur-md rounded-full px-4 py-2 shadow-lg border-2 border-walmart-blue/40 walmart-card-enhanced">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-semibold text-gray-700">Live Neo4j Engine</span>
              </div>
              <div className="flex items-center gap-2 bg-white/95 backdrop-blur-md rounded-full px-4 py-2 shadow-lg border-2 border-walmart-blue/40 walmart-card-enhanced">
                <Cpu className="w-4 h-4 text-walmart-blue" />
                <span className="text-sm font-semibold text-gray-700">AI Route Optimization</span>
              </div>
              <div className="flex items-center gap-2 bg-white/95 backdrop-blur-md rounded-full px-4 py-2 shadow-lg border-2 border-walmart-blue/40 walmart-card-enhanced">
                <Globe className="w-4 h-4 text-walmart-green" />
                <span className="text-sm font-semibold text-gray-700">India Operations</span>
              </div>
              <div className="flex items-center gap-2 bg-white/95 backdrop-blur-md rounded-full px-4 py-2 shadow-lg border-2 border-walmart-blue/40 walmart-card-enhanced">
                <Clock className="w-4 h-4 text-walmart-orange" />
                <span className="text-sm font-semibold text-gray-700">Real-time: {currentTime}</span>
              </div>
            </div>
          </div>

          {/* Real-time Alerts */}
          {optimizationMessage && (
            <Alert className="bg-gradient-to-r from-walmart-blue/10 via-walmart-yellow/10 to-walmart-orange/10 backdrop-blur-md shadow-2xl rounded-2xl border-2 border-walmart-blue/40 walmart-card-enhanced">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-walmart-blue rounded-lg">
                  <Sparkles className="h-5 w-5 text-white animate-pulse" />
                </div>
                <div className="flex-1">
                  <AlertTitle className="text-lg font-bold text-walmart-navy">AI Route Optimization</AlertTitle>
                  <AlertDescription className="text-gray-700 font-medium">{optimizationMessage}</AlertDescription>
                </div>
              </div>
            </Alert>
          )}

          {/* Premium KPI Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Orders */}
            <Card className="border-0 bg-gradient-to-br from-white via-white to-blue-50/30 shadow-2xl hover:shadow-3xl transition-all duration-500 hover:-translate-y-2 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-walmart-blue/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="absolute top-4 right-4 w-20 h-20 bg-walmart-blue/5 rounded-full -mr-10 -mt-10"></div>
              <CardHeader className="pb-3 relative z-10">
                <div className="flex items-center justify-between">
                  <div className="p-3 bg-gradient-to-br from-walmart-blue to-walmart-navy rounded-xl shadow-lg">
                    <Activity className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex items-center gap-1 bg-green-100 px-2 py-1 rounded-full">
                    <TrendingUp className="h-3 w-3 text-green-600" />
                    <span className="text-xs font-bold text-green-600">+12%</span>
                  </div>
                </div>
                <CardTitle className="text-sm font-semibold text-gray-700 mt-3">Total Orders</CardTitle>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="space-y-3">
                  <div className="text-4xl font-black text-walmart-navy">{metrics.totalOrders}</div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Completed</span>
                    <span className="font-bold text-walmart-blue">{metrics.completedOrders}</span>
                  </div>
                  <div className="relative">
                    <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-2000 ease-out relative"
                        style={{ width: `${progressAnimation}%` }}
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-400/50 to-blue-500/50 animate-pulse"></div>
                        <div className="absolute right-0 top-0 w-2 h-full bg-white/30 rounded-full animate-pulse"></div>
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 flex items-center justify-between">
                    <span>{Math.round((metrics.completedOrders / metrics.totalOrders) * 100)}% completion rate</span>
                    <span className="font-medium text-blue-600">{metrics.completedOrders}/{metrics.totalOrders}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Active Drivers */}
            <Card className="border-0 bg-gradient-to-br from-white via-white to-green-50/30 shadow-2xl hover:shadow-3xl transition-all duration-500 hover:-translate-y-2 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-walmart-green/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="absolute top-4 right-4 w-20 h-20 bg-walmart-green/5 rounded-full -mr-10 -mt-10"></div>
              <CardHeader className="pb-3 relative z-10">
                <div className="flex items-center justify-between">
                  <div className="p-3 bg-gradient-to-br from-walmart-green to-emerald-600 rounded-xl shadow-lg">
                    <Truck className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex items-center gap-1 bg-blue-100 px-2 py-1 rounded-full">
                    <Users className="h-3 w-3 text-blue-600" />
                    <span className="text-xs font-bold text-blue-600">Fleet</span>
                  </div>
                </div>
                <CardTitle className="text-sm font-semibold text-gray-700 mt-3">Active Drivers</CardTitle>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="space-y-3">
                  <div className="text-4xl font-black text-walmart-green">{metrics.activeDrivers}</div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                      <span className="text-gray-600">Busy: {drivers.filter(d => d.status === 'busy').length}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      <span className="text-gray-600">Available: {drivers.filter(d => d.status === 'available').length}</span>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500">
                    Fleet utilization: {Math.round((drivers.filter(d => d.status === 'busy').length / drivers.length) * 100)}%
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Avg Delivery Time */}
            <Card className="border-0 bg-gradient-to-br from-white via-white to-yellow-50/30 shadow-2xl hover:shadow-3xl transition-all duration-500 hover:-translate-y-2 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-walmart-yellow/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="absolute top-4 right-4 w-20 h-20 bg-walmart-yellow/5 rounded-full -mr-10 -mt-10"></div>
              <CardHeader className="pb-3 relative z-10">
                <div className="flex items-center justify-between">
                  <div className="p-3 bg-gradient-to-br from-walmart-yellow to-walmart-orange rounded-xl shadow-lg">
                    <Clock className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex items-center gap-1 bg-green-100 px-2 py-1 rounded-full">
                    <TrendingDown className="h-3 w-3 text-green-600" />
                    <span className="text-xs font-bold text-green-600">-18%</span>
                  </div>
                </div>
                <CardTitle className="text-sm font-semibold text-gray-700 mt-3">Avg Delivery Time</CardTitle>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="space-y-3">
                  <div className="flex items-baseline gap-1">
                    <div className="text-4xl font-black text-walmart-orange">{metrics.avgDeliveryTime}</div>
                    <div className="text-lg font-bold text-gray-500">min</div>
                  </div>
                  <div className="text-xs text-gray-500">
                    On-time rate: <span className="font-bold text-walmart-green">{metrics.onTimeRate}%</span>
                  </div>
                  <div className="text-xs text-green-600 font-medium">
                    18% faster than yesterday
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Hourly Savings */}
            <Card className="border-0 bg-gradient-to-br from-white via-white to-orange-50/30 shadow-2xl hover:shadow-3xl transition-all duration-500 hover:-translate-y-2 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-walmart-orange/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="absolute top-4 right-4 w-20 h-20 bg-walmart-orange/5 rounded-full -mr-10 -mt-10"></div>
              <CardHeader className="pb-3 relative z-10">
                <div className="flex items-center justify-between">
                  <div className="p-3 bg-gradient-to-br from-walmart-orange to-red-500 rounded-xl shadow-lg">
                    <DollarSign className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex items-center gap-1 bg-green-100 px-2 py-1 rounded-full">
                    <TrendingUp className="h-3 w-3 text-green-600" />
                    <span className="text-xs font-bold text-green-600">+{metrics.efficiency}%</span>
                  </div>
                </div>
                <CardTitle className="text-sm font-semibold text-gray-700 mt-3">Hourly Savings</CardTitle>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="space-y-3">
                  <div className="flex items-baseline gap-1">
                    <div className="text-xl font-bold text-gray-600">₹</div>
                    <div className="text-3xl font-black text-walmart-orange">{metrics.hourlyRate.toLocaleString()}</div>
                  </div>
                  <div className="text-xs text-gray-500">
                    Daily projection: <span className="font-bold text-walmart-orange">₹{Math.round(metrics.hourlyRate * 8).toLocaleString()}</span>
                  </div>
                  <div className="text-xs text-green-600 font-medium">
                    +{metrics.efficiency}% efficiency gain
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Premium Tabs Navigation */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
            <TabsList className="grid w-full grid-cols-5 bg-white/95 backdrop-blur-md border-2 border-walmart-blue/40 rounded-2xl p-2 shadow-xl walmart-card-enhanced">
              <TabsTrigger
                value="overview"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-walmart-blue data-[state=active]:to-walmart-navy data-[state=active]:text-white font-semibold rounded-xl transition-all duration-300"
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                Overview
              </TabsTrigger>
              <TabsTrigger
                value="orders"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-walmart-blue data-[state=active]:to-walmart-navy data-[state=active]:text-white font-semibold rounded-xl transition-all duration-300"
              >
                <Package className="w-4 h-4 mr-2" />
                Orders
              </TabsTrigger>
              <TabsTrigger
                value="drivers"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-walmart-blue data-[state=active]:to-walmart-navy data-[state=active]:text-white font-semibold rounded-xl transition-all duration-300"
              >
                <Users className="w-4 h-4 mr-2" />
                Drivers
              </TabsTrigger>
              <TabsTrigger
                value="map"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-walmart-blue data-[state=active]:to-walmart-navy data-[state=active]:text-white font-semibold rounded-xl transition-all duration-300"
              >
                <MapPin className="w-4 h-4 mr-2" />
                Live Map
              </TabsTrigger>
              <TabsTrigger
                value="analytics"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-walmart-blue data-[state=active]:to-walmart-navy data-[state=active]:text-white font-semibold rounded-xl transition-all duration-300"
              >
                <BarChart className="w-4 h-4 mr-2" />
                Analytics
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-8">
              {/* AI Optimization Command Center */}
              <Card className="relative overflow-hidden bg-gradient-to-br from-white via-blue-50/30 to-walmart-blue/5 shadow-2xl border-0 rounded-3xl">
                {/* Premium Background Effects */}
                <div className="absolute inset-0 bg-gradient-to-br from-walmart-blue/5 via-transparent to-walmart-yellow/5"></div>
                <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-walmart-blue/10 to-transparent rounded-full -mr-20 -mt-20"></div>
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-br from-walmart-yellow/10 to-transparent rounded-full -ml-16 -mb-16"></div>

                {/* Floating Status Indicators */}
                <div className="absolute top-6 right-6 flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-white/80 backdrop-blur-md rounded-full px-3 py-1 shadow-lg">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-xs font-semibold text-gray-700">Neo4j Active</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/80 backdrop-blur-md rounded-full px-3 py-1 shadow-lg">
                    <Cpu className="w-3 h-3 text-walmart-blue" />
                    <span className="text-xs font-semibold text-gray-700">AI Ready</span>
                  </div>
                </div>

                <CardHeader className="relative z-10 pb-6">
                  <div className="flex items-center gap-4">
                    <div className="p-4 bg-gradient-to-br from-walmart-blue via-walmart-navy to-blue-800 rounded-2xl shadow-xl">
                      <Brain className="h-8 w-8 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl font-black text-gray-900">
                        AI Optimization Command Center
                      </CardTitle>
                      <CardDescription className="text-gray-600 font-medium">
                        Trigger real-world scenarios to demonstrate Neo4j&apos;s route optimization power
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="relative z-10">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* New Order Trigger */}
                    <div className="group relative">
                      <Button
                        onClick={() => triggerOptimization('New Order')}
                        disabled={isOptimizing}
                        className="w-full h-20 bg-gradient-to-br from-walmart-blue to-walmart-navy hover:from-blue-700 hover:to-blue-900 text-white font-bold border-0 shadow-xl rounded-2xl transition-all duration-300 hover:scale-105 hover:shadow-2xl disabled:opacity-50 relative overflow-hidden"
                      >
                        {/* Shimmer Effect */}
                        <div className="absolute inset-0 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 group-hover:animate-shimmer"></div>

                        <div className="flex flex-col items-center gap-2">
                          <div className="p-2 bg-white/20 rounded-xl">
                            <Target className="h-6 w-6" />
                          </div>
                          <span className="text-sm font-bold">
                            {isOptimizing ? 'Optimizing...' : 'New Order'}
                          </span>
                        </div>
                      </Button>
                      <div className="mt-3 text-center">
                        <p className="text-xs text-gray-600 font-medium">
                          Simulate customer placing urgent order
                        </p>
                      </div>
                    </div>

                    {/* Traffic Update Trigger */}
                    <div className="group relative">
                      <Button
                        onClick={() => triggerOptimization('Traffic Update')}
                        disabled={isOptimizing}
                        className="w-full h-20 bg-gradient-to-br from-walmart-orange to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold border-0 shadow-xl rounded-2xl transition-all duration-300 hover:scale-105 hover:shadow-2xl disabled:opacity-50 relative overflow-hidden"
                      >
                        <div className="absolute inset-0 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 group-hover:animate-shimmer"></div>

                        <div className="flex flex-col items-center gap-2">
                          <div className="p-2 bg-white/20 rounded-xl">
                            <AlertTriangle className="h-6 w-6" />
                          </div>
                          <span className="text-sm font-bold">
                            {isOptimizing ? 'Optimizing...' : 'Traffic Alert'}
                          </span>
                        </div>
                      </Button>
                      <div className="mt-3 text-center">
                        <p className="text-xs text-gray-600 font-medium">
                          Simulate real-time traffic disruption
                        </p>
                      </div>
                    </div>

                    {/* Customer Update Trigger */}
                    <div className="group relative">
                      <Button
                        onClick={() => triggerOptimization('Customer Change')}
                        disabled={isOptimizing}
                        className="w-full h-20 bg-gradient-to-br from-walmart-green to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold border-0 shadow-xl rounded-2xl transition-all duration-300 hover:scale-105 hover:shadow-2xl disabled:opacity-50 relative overflow-hidden"
                      >
                        <div className="absolute inset-0 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 group-hover:animate-shimmer"></div>

                        <div className="flex flex-col items-center gap-2">
                          <div className="p-2 bg-white/20 rounded-xl">
                            <Bell className="h-6 w-6" />
                          </div>
                          <span className="text-sm font-bold">
                            {isOptimizing ? 'Optimizing...' : 'Customer Update'}
                          </span>
                        </div>
                      </Button>
                      <div className="mt-3 text-center">
                        <p className="text-xs text-gray-600 font-medium">
                          Simulate customer changing delivery
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Quick Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-white/95 backdrop-blur-md rounded-xl border-2 border-walmart-blue/30 shadow-lg walmart-card-enhanced">
                      <div className="text-2xl font-black text-walmart-blue">0.3s</div>
                      <div className="text-xs text-gray-600 font-medium">Optimization Speed</div>
                    </div>
                    <div className="text-center p-4 bg-white/95 backdrop-blur-md rounded-xl border-2 border-walmart-yellow/40 shadow-lg walmart-card-enhanced">
                      <div className="text-2xl font-black text-walmart-orange">47</div>
                      <div className="text-xs text-gray-600 font-medium">Connected Routes</div>
                    </div>
                    <div className="text-center p-4 bg-white/95 backdrop-blur-md rounded-xl border-2 border-walmart-green/40 shadow-lg walmart-card-enhanced">
                      <div className="text-2xl font-black text-walmart-green">98.7%</div>
                      <div className="text-xs text-gray-600 font-medium">Success Rate</div>
                    </div>
                    <div className="text-center p-4 bg-white/95 backdrop-blur-md rounded-xl border-2 border-walmart-navy/30 shadow-lg walmart-card-enhanced">
                      <div className="text-2xl font-black text-walmart-navy">$47K</div>
                      <div className="text-xs text-gray-600 font-medium">Hourly Savings</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Environmental Impact */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="border-0 shadow-xl bg-white/95 backdrop-blur-sm">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-3 text-xl text-gray-900">
                      <div className="p-2 bg-emerald-100 rounded-lg">
                        <Globe className="h-6 w-6 text-emerald-600" />
                      </div>
                      Environmental Impact
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-semibold text-gray-700">Fuel Savings</span>
                          <span className="text-lg font-bold text-emerald-600">{metrics.fuelSavings}%</span>
                        </div>
                        <Progress value={metrics.fuelSavings} className="h-3" />
                        <p className="text-xs text-gray-500 mt-1">vs traditional routing</p>
                      </div>
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-semibold text-gray-700">CO2 Reduction</span>
                          <span className="text-lg font-bold text-emerald-600">{metrics.co2Reduction}%</span>
                        </div>
                        <Progress value={metrics.co2Reduction} className="h-3" />
                        <p className="text-xs text-gray-500 mt-1">carbon footprint impact</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-xl bg-white/95 backdrop-blur-sm">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-3 text-xl text-gray-900">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Gauge className="h-6 w-6 text-blue-600" />
                      </div>
                      System Performance
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-semibold text-gray-700">Route Efficiency</span>
                          <span className="text-lg font-bold text-blue-600">{metrics.efficiency}%</span>
                        </div>
                        <Progress value={metrics.efficiency} className="h-3" />
                        <p className="text-xs text-gray-500 mt-1">optimization performance</p>
                      </div>
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-semibold text-gray-700">On-Time Delivery</span>
                          <span className="text-lg font-bold text-blue-600">{metrics.onTimeRate}%</span>
                        </div>
                        <Progress value={metrics.onTimeRate} className="h-3" />
                        <p className="text-xs text-gray-500 mt-1">perfect delivery record</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Premium Business Insights */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* ROI Calculator */}
                <Card className="lg:col-span-2 border-0 shadow-xl bg-white/95 backdrop-blur-sm">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-3 text-xl text-gray-900">
                      <div className="p-2 bg-orange-100 rounded-lg">
                        <DollarSign className="h-6 w-6 text-orange-600" />
                      </div>
                      Real-Time ROI Calculator
                    </CardTitle>
                    <CardDescription className="text-gray-600 font-medium">
                      Live savings calculation based on current optimization performance
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-4 bg-blue-500 rounded-2xl text-white shadow-lg">
                        <div className="text-2xl font-bold">₹{metrics.hourlyRate.toLocaleString()}</div>
                        <div className="text-xs opacity-90">Hourly Savings</div>
                      </div>
                      <div className="text-center p-4 bg-emerald-500 rounded-2xl text-white shadow-lg">
                        <div className="text-2xl font-bold">₹{Math.round(metrics.hourlyRate * 24).toLocaleString()}</div>
                        <div className="text-xs opacity-90">Daily Projection</div>
                      </div>
                      <div className="text-center p-4 bg-orange-500 rounded-2xl text-white shadow-lg">
                        <div className="text-2xl font-bold">₹{Math.round(metrics.hourlyRate * 24 * 30 / 1000)}K</div>
                        <div className="text-xs opacity-90">Monthly Impact</div>
                      </div>
                      <div className="text-center p-4 bg-red-500 rounded-2xl text-white shadow-lg">
                        <div className="text-2xl font-bold">₹{Math.round(metrics.hourlyRate * 24 * 365 / 1000000)}M</div>
                        <div className="text-xs opacity-90">Yearly Potential</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-700 font-medium">Efficiency Gain:</span>
                        <span className="font-bold text-emerald-600">+{metrics.efficiency}%</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-700 font-medium">Cost Reduction:</span>
                        <span className="font-bold text-blue-600">-23%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Live Statistics */}
                <Card className="border-0 shadow-xl bg-white/95 backdrop-blur-sm">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-3 text-xl text-gray-900">
                      <div className="p-2 bg-emerald-100 rounded-lg">
                        <Activity className="h-6 w-6 text-emerald-600" />
                      </div>
                      Live Statistics
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 gap-4">
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Target className="h-5 w-5 text-emerald-600" />
                          <span className="text-sm font-semibold text-gray-700">Active Routes</span>
                        </div>
                        <span className="text-lg font-bold text-emerald-600">47</span>
                      </div>

                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Gauge className="h-5 w-5 text-blue-600" />
                          <span className="text-sm font-semibold text-gray-700">Avg Speed</span>
                        </div>
                        <span className="text-lg font-bold text-blue-600">42 km/h</span>
                      </div>

                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Clock className="h-5 w-5 text-orange-600" />
                          <span className="text-sm font-semibold text-gray-700">Queue Time</span>
                        </div>
                        <span className="text-lg font-bold text-orange-600">1.2 min</span>
                      </div>

                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                          <span className="text-sm font-semibold text-gray-700">Success Rate</span>
                        </div>
                        <span className="text-lg font-bold text-green-600">98.7%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="orders" className="space-y-8">
              {/* Premium Order Management Interface */}
              <Card className="relative overflow-hidden bg-gradient-to-br from-white via-gray-50/30 to-walmart-blue/5 shadow-2xl border-0 rounded-3xl">
                {/* Background Effects */}
                <div className="absolute inset-0 bg-gradient-to-br from-walmart-blue/3 via-transparent to-gray-50/50"></div>
                <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-walmart-blue/5 to-transparent rounded-full -mr-40 -mt-40"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-br from-walmart-yellow/5 to-transparent rounded-full -ml-32 -mb-32"></div>

                <CardHeader className="relative z-10 pb-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Package className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <CardTitle className="text-xl font-bold text-gray-900">
                          Order Management Center
                        </CardTitle>
                        <CardDescription className="text-gray-600 font-medium">
                          Real-time order tracking and optimization control
                        </CardDescription>
                      </div>
                      <Badge className="bg-blue-100 text-blue-800 border-blue-200 px-3 py-1 font-medium">
                        {orders.length} total orders
                      </Badge>
                    </div>

                    {/* Control Panel */}
                    <div className="flex items-center gap-3">
                      <Select>
                        <SelectTrigger className="w-48 bg-white/80 backdrop-blur-md border-walmart-blue/20 shadow-lg rounded-xl">
                          <SelectValue placeholder="Filter by status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Orders</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="assigned">Assigned</SelectItem>
                          <SelectItem value="in-progress">In Progress</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                        </SelectContent>
                      </Select>

                      <Button
                        variant="outline"
                        size="sm"
                        className="bg-white/80 backdrop-blur-md border-walmart-blue/20 shadow-lg hover:bg-walmart-blue/10 rounded-xl px-4"
                      >
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Refresh
                      </Button>

                      <Button
                        size="sm"
                        className="bg-gradient-to-r from-walmart-blue to-walmart-navy text-white shadow-lg hover:shadow-xl rounded-xl px-4"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Export
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="relative z-10 space-y-6">
                  {/* Quick Stats Row */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="text-center p-4 bg-white/95 backdrop-blur-md rounded-xl border-2 border-walmart-blue/40 shadow-lg walmart-card-enhanced">
                      <div className="text-2xl font-black text-walmart-blue">{orders.filter(o => o.status === 'pending').length}</div>
                      <div className="text-xs text-gray-600 font-medium">Pending</div>
                    </div>
                    <div className="text-center p-4 bg-white/95 backdrop-blur-md rounded-xl border-2 border-walmart-green/40 shadow-lg walmart-card-enhanced">
                      <div className="text-2xl font-black text-walmart-green">{orders.filter(o => o.status === 'assigned').length}</div>
                      <div className="text-xs text-gray-600 font-medium">Assigned</div>
                    </div>
                    <div className="text-center p-4 bg-white/95 backdrop-blur-md rounded-xl border-2 border-walmart-orange/40 shadow-lg walmart-card-enhanced">
                      <div className="text-2xl font-black text-walmart-orange">{orders.filter(o => o.status === 'in-progress').length}</div>
                      <div className="text-xs text-gray-600 font-medium">In Progress</div>
                    </div>
                    <div className="text-center p-4 bg-white/95 backdrop-blur-md rounded-xl border-2 border-green-500/40 shadow-lg walmart-card-enhanced">
                      <div className="text-2xl font-black text-green-600">{orders.filter(o => o.status === 'delivered').length}</div>
                      <div className="text-xs text-gray-600 font-medium">Delivered</div>
                    </div>
                  </div>

                  {/* Modern Order Cards */}
                  <div className="space-y-3">
                    {orders.map((order) => {
                      const getStatusColor = (status: string) => {
                        switch (status) {
                          case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
                          case 'assigned': return 'bg-purple-100 text-purple-800 border-purple-300';
                          case 'in-progress': return 'bg-blue-100 text-blue-800 border-blue-300';
                          case 'delivered': return 'bg-green-100 text-green-800 border-green-300';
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

                      return (
                        <Card key={order.id} className="border-0 shadow-lg bg-white/95 backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5">
                          <CardContent className="p-4">
                            <div className="flex items-center gap-4">
                              {/* Order Number Circle */}
                              <div className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold shadow-md ${order.status === 'delivered'
                                  ? 'bg-green-500 text-white'
                                  : order.status === 'in-progress'
                                    ? 'bg-blue-500 text-white'
                                    : order.status === 'assigned'
                                      ? 'bg-purple-500 text-white'
                                      : 'bg-yellow-500 text-white'
                                }`}>
                                {order.status === 'delivered' ? '✓' : `#${order.id}`}
                              </div>

                              {/* Order Info */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="font-bold text-gray-900">Order #{order.id}</h4>
                                  <Badge className={`${getStatusColor(order.status)} text-xs px-2 py-0.5 border`}>
                                    {order.status.replace('-', ' ')}
                                  </Badge>
                                  <Badge className={`${getPriorityColor(order.priority)} text-xs px-2 py-0.5 border`}>
                                    {order.priority}
                                  </Badge>
                                </div>
                                <p className="text-sm text-gray-600 truncate mb-2">
                                  👤 {order.customer} • 📍 {order.address}
                                </p>
                                <div className="flex items-center gap-4 text-xs text-gray-500">
                                  <span className="flex items-center gap-1">
                                    🕐 {order.timestamp}
                                  </span>
                                  {order.driver && (
                                    <span className="flex items-center gap-1">
                                      🚚 {order.driver}
                                    </span>
                                  )}
                                  {order.eta && (
                                    <span className="flex items-center gap-1">
                                      ⏱️ ETA: {order.eta}
                                    </span>
                                  )}
                                </div>
                                {!order.driver && order.status === 'pending' && (
                                  <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-800">
                                    ⚠️ Awaiting driver assignment
                                  </div>
                                )}
                              </div>

                              {/* Actions */}
                              <div className="flex flex-col gap-2">
                                <Button
                                  size="sm"
                                  className="bg-blue-500 hover:bg-blue-600 text-white text-xs px-6 py-2 w-full"
                                >
                                  📍 Track
                                </Button>
                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-xs px-4 py-2 border-green-300 text-green-600 hover:bg-green-50 flex-1"
                                  >
                                    🚚 Assign
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-xs px-4 py-2 border-purple-300 text-purple-600 hover:bg-purple-50 flex-1"
                                  >
                                    ⚙️ Settings
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="drivers" className="space-y-8">
              {/* Premium Driver Fleet Management */}
              <Card className="relative overflow-hidden bg-gradient-to-br from-white via-green-50/30 to-walmart-green/5 shadow-2xl border-0 rounded-3xl">
                {/* Background Effects */}
                <div className="absolute inset-0 bg-gradient-to-br from-walmart-green/3 via-transparent to-emerald-50/50"></div>
                <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-walmart-green/5 to-transparent rounded-full -mr-40 -mt-40"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-br from-emerald-200/10 to-transparent rounded-full -ml-32 -mb-32"></div>

                <CardHeader className="relative z-10 pb-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-4 bg-gradient-to-br from-walmart-green to-emerald-600 rounded-2xl shadow-xl">
                        <Users className="h-8 w-8 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-2xl font-black text-gray-900">
                          Driver Fleet Command
                        </CardTitle>
                        <CardDescription className="text-gray-600 font-medium">
                          Real-time fleet monitoring and performance analytics
                        </CardDescription>
                      </div>
                    </div>

                    {/* Fleet Status Overview */}
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2 bg-white/80 backdrop-blur-md rounded-full px-4 py-2 shadow-lg border border-walmart-green/20">
                        <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-sm font-semibold text-gray-700">
                          {drivers.filter(d => d.status === 'available').length} Available
                        </span>
                      </div>
                      <div className="flex items-center gap-2 bg-white/80 backdrop-blur-md rounded-full px-4 py-2 shadow-lg border border-walmart-yellow/30">
                        <div className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse"></div>
                        <span className="text-sm font-semibold text-gray-700">
                          {drivers.filter(d => d.status === 'busy').length} Active
                        </span>
                      </div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="relative z-10">
                  {/* Fleet Analytics */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <div className="text-center p-4 bg-white/95 backdrop-blur-md rounded-xl border-2 border-walmart-green/40 shadow-lg walmart-card-enhanced">
                      <div className="text-3xl font-black text-walmart-green">{drivers.length}</div>
                      <div className="text-xs text-gray-600 font-medium">Total Fleet</div>
                    </div>
                    <div className="text-center p-4 bg-white/95 backdrop-blur-md rounded-xl border-2 border-walmart-blue/40 shadow-lg walmart-card-enhanced">
                      <div className="text-3xl font-black text-walmart-blue">
                        {Math.round(drivers.reduce((acc, d) => acc + d.efficiency, 0) / drivers.length)}%
                      </div>
                      <div className="text-xs text-gray-600 font-medium">Avg Efficiency</div>
                    </div>
                    <div className="text-center p-4 bg-white/95 backdrop-blur-md rounded-xl border-2 border-walmart-orange/40 shadow-lg walmart-card-enhanced">
                      <div className="text-3xl font-black text-walmart-orange">
                        {drivers.reduce((acc, d) => acc + d.ordersAssigned, 0)}
                      </div>
                      <div className="text-xs text-gray-600 font-medium">Active Orders</div>
                    </div>
                    <div className="text-center p-4 bg-white/95 backdrop-blur-md rounded-xl border-2 border-walmart-yellow/40 shadow-lg walmart-card-enhanced">
                      <div className="text-3xl font-black text-walmart-navy">
                        {Math.round((drivers.filter(d => d.status === 'busy').length / drivers.length) * 100)}%
                      </div>
                      <div className="text-xs text-gray-600 font-medium">Utilization</div>
                    </div>
                  </div>

                  {/* Modern Driver Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {drivers.map((driver) => (
                      <Card key={driver.id} className="border-0 shadow-lg bg-white/95 backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5">
                        <CardContent className="p-6">
                          <div className="flex items-center gap-4 mb-6">
                            {/* Driver Avatar */}
                            <div className="relative">
                              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
                                <span className="text-white font-bold text-xl">
                                  {driver.name.split(' ').map(n => n[0]).join('')}
                                </span>
                              </div>
                              <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white shadow-lg ${driver.status === 'available' ? 'bg-green-500' :
                                  driver.status === 'busy' ? 'bg-yellow-500' : 'bg-red-500'
                                }`}></div>
                            </div>

                            {/* Driver Info */}
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="text-lg font-bold text-gray-900">{driver.name}</h4>
                                <Badge className={`${getDriverStatusColor(driver.status)} text-xs px-2 py-0.5 border`}>
                                  {driver.status}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600">{driver.vehicle}</p>
                            </div>
                          </div>

                          {/* Driver Stats */}
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div className="p-3 bg-gray-50 rounded-lg">
                                <div className="flex items-center gap-2 mb-1">
                                  <MapPin className="h-4 w-4 text-blue-600" />
                                  <span className="text-xs font-semibold text-gray-700">Location</span>
                                </div>
                                <p className="text-sm font-bold text-gray-900">{driver.location}</p>
                              </div>

                              <div className="p-3 bg-gray-50 rounded-lg">
                                <div className="flex items-center gap-2 mb-1">
                                  <Package className="h-4 w-4 text-orange-600" />
                                  <span className="text-xs font-semibold text-gray-700">Orders</span>
                                </div>
                                <p className="text-sm font-bold text-orange-600">{driver.ordersAssigned} Active</p>
                              </div>
                            </div>

                            {driver.eta && (
                              <div className="p-3 bg-gray-50 rounded-lg">
                                <div className="flex items-center gap-2 mb-1">
                                  <Timer className="h-4 w-4 text-green-600" />
                                  <span className="text-xs font-semibold text-gray-700">Next Delivery ETA</span>
                                </div>
                                <p className="text-sm font-bold text-green-600">{driver.eta}</p>
                              </div>
                            )}

                            {/* Performance Meter */}
                            <div className="p-3 bg-gray-50 rounded-lg">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-semibold text-gray-700">Performance</span>
                                <span className="text-sm font-bold text-green-600">{driver.efficiency}%</span>
                              </div>
                              <div className="relative">
                                <div className="w-full bg-gray-200 rounded-full h-3">
                                  <div
                                    className={`h-3 rounded-full transition-all duration-1000 ${driver.efficiency >= 95 ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                                        driver.efficiency >= 85 ? 'bg-gradient-to-r from-blue-500 to-blue-600' :
                                          'bg-gradient-to-r from-yellow-500 to-orange-500'
                                      }`}
                                    style={{ width: `${driver.efficiency}%` }}
                                  ></div>
                                </div>
                                {driver.efficiency >= 95 && (
                                  <div className="absolute top-0 right-0 -mt-1 -mr-1">
                                    <Star className="h-4 w-4 text-yellow-500 fill-current" />
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3 pt-3">
                              <Button
                                size="sm"
                                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white text-xs px-4 py-2"
                              >
                                📍 Track
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="flex-1 border-green-300 text-green-600 hover:bg-green-50 text-xs px-4 py-2"
                              >
                                📞 Contact
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="map" className="space-y-8">
              <div className="bg-white rounded-xl shadow-lg border-0 p-4 overflow-hidden">
                <LiveMap />
              </div>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-8">
              {/* Premium Analytics Dashboard */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Performance Metrics */}
                <Card className="relative overflow-hidden bg-gradient-to-br from-white via-blue-50/30 to-walmart-blue/5 shadow-2xl border-0 rounded-3xl">
                  <div className="absolute inset-0 bg-gradient-to-br from-walmart-blue/3 via-transparent to-blue-50/50"></div>
                  <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-walmart-blue/10 to-transparent rounded-full -mr-20 -mt-20"></div>

                  <CardHeader className="relative z-10">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-gradient-to-br from-walmart-blue to-walmart-navy rounded-xl shadow-lg">
                        <BarChart3 className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-xl font-black text-gray-900">
                          Performance Analytics
                        </CardTitle>
                        <CardDescription className="text-gray-600 font-medium">
                          Real-time efficiency and optimization insights
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="relative z-10 space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-6 bg-gradient-to-br from-walmart-blue to-walmart-navy rounded-2xl text-white shadow-lg">
                        <div className="text-4xl font-black mb-2">{metrics.efficiency}%</div>
                        <div className="text-sm opacity-90">Route Efficiency</div>
                        <div className="mt-2 flex items-center justify-center gap-1">
                          <TrendingUp className="h-4 w-4" />
                          <span className="text-xs">+15% vs yesterday</span>
                        </div>
                      </div>

                      <div className="text-center p-6 bg-gradient-to-br from-walmart-green to-emerald-600 rounded-2xl text-white shadow-lg">
                        <div className="text-4xl font-black mb-2">{metrics.onTimeRate}%</div>
                        <div className="text-sm opacity-90">On-Time Delivery</div>
                        <div className="mt-2 flex items-center justify-center gap-1">
                          <TrendingUp className="h-4 w-4" />
                          <span className="text-xs">+8% vs yesterday</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-lg border-0">
                      <h4 className="font-bold text-gray-900 mb-3">Today&apos;s Highlights</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-700">Peak optimization time:</span>
                          <span className="font-bold text-blue-600">0.3 seconds</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-700">Routes recalculated:</span>
                          <span className="font-bold text-green-600">247 times</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-700">Fuel saved:</span>
                          <span className="font-bold text-orange-600">{metrics.fuelSavings}%</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* ROI Impact */}
                <Card className="relative overflow-hidden bg-gradient-to-br from-white via-orange-50/30 to-walmart-orange/5 shadow-2xl border-0 rounded-3xl">
                  <div className="absolute inset-0 bg-gradient-to-br from-walmart-orange/3 via-transparent to-orange-50/50"></div>
                  <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-walmart-orange/10 to-transparent rounded-full -mr-20 -mt-20"></div>

                  <CardHeader className="relative z-10">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-gradient-to-br from-walmart-orange to-red-500 rounded-xl shadow-lg">
                        <TrendingUp className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-xl font-black text-gray-900">ROI Analysis</CardTitle>
                        <CardDescription className="text-gray-700 font-medium">Business impact and cost savings metrics</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="relative z-10 space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-6 bg-gradient-to-br from-walmart-yellow to-walmart-orange rounded-2xl text-white shadow-lg">
                        <div className="text-4xl font-black mb-2">₹{metrics.hourlyRate.toLocaleString()}</div>
                        <div className="text-sm opacity-90">Hourly Savings</div>
                        <div className="mt-2 flex items-center justify-center gap-1">
                          <DollarSign className="h-4 w-4" />
                          <span className="text-xs">Real-time impact</span>
                        </div>
                      </div>
                      <div className="text-center p-6 bg-gradient-to-br from-walmart-green to-emerald-600 rounded-2xl text-white shadow-lg">
                        <div className="text-4xl font-black mb-2">{Math.round((metrics.completedOrders / metrics.totalOrders) * 100)}%</div>
                        <div className="text-sm opacity-90">Success Rate</div>
                        <div className="mt-2 flex items-center justify-center gap-1">
                          <CheckCircle className="h-4 w-4" />
                          <span className="text-xs">Industry leading</span>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg border-0">
                      <h4 className="font-bold text-gray-900 mb-3">Cost Impact Analysis</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-700">Daily savings projection:</span>
                          <span className="font-bold text-green-600">₹{Math.round(metrics.hourlyRate * 8).toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-700">Monthly impact:</span>
                          <span className="font-bold text-blue-600">₹{Math.round(metrics.hourlyRate * 8 * 30 / 1000)}K</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-700">Annual potential:</span>
                          <span className="font-bold text-orange-600">₹{Math.round(metrics.hourlyRate * 8 * 365 / 1000000)}M</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Environmental & Efficiency Breakdown */}
              <Card className="relative overflow-hidden bg-gradient-to-br from-white via-green-50/30 to-walmart-green/5 shadow-2xl border-0 rounded-3xl">
                <div className="absolute inset-0 bg-gradient-to-br from-walmart-green/3 via-transparent to-green-50/50"></div>
                <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-walmart-green/5 to-transparent rounded-full -mr-40 -mt-40"></div>

                <CardHeader className="relative z-10">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gradient-to-br from-walmart-green to-emerald-600 rounded-xl shadow-lg">
                      <Globe className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-xl font-black text-gray-900">
                        Environmental Impact & Efficiency
                      </CardTitle>
                      <CardDescription className="text-gray-700 font-medium">
                        Sustainability metrics and operational excellence
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="relative z-10">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="p-6 bg-white rounded-xl shadow-lg border-0 hover:shadow-xl transition-all duration-300">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-green-600 mb-2">{metrics.fuelSavings}%</div>
                        <div className="text-sm font-semibold text-gray-700">Fuel Savings</div>
                        <div className="mt-2 text-xs text-gray-500">vs traditional routing</div>
                      </div>
                    </div>
                    <div className="p-6 bg-white rounded-xl shadow-lg border-0 hover:shadow-xl transition-all duration-300">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-emerald-600 mb-2">{metrics.co2Reduction}%</div>
                        <div className="text-sm font-semibold text-gray-700">CO2 Reduction</div>
                        <div className="mt-2 text-xs text-gray-500">carbon footprint</div>
                      </div>
                    </div>
                    <div className="p-6 bg-white rounded-xl shadow-lg border-0 hover:shadow-xl transition-all duration-300">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-blue-600 mb-2">47</div>
                        <div className="text-sm font-semibold text-gray-700">Connected Routes</div>
                        <div className="mt-2 text-xs text-gray-500">optimized simultaneously</div>
                      </div>
                    </div>
                    <div className="p-6 bg-white rounded-xl shadow-lg border-0 hover:shadow-xl transition-all duration-300">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-orange-600 mb-2">0.3s</div>
                        <div className="text-sm font-semibold text-gray-700">Optimization Speed</div>
                        <div className="mt-2 text-xs text-gray-500">Neo4j graph power</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
