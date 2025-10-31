'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface Order {
  id: string;
  status: 'pending' | 'assigned' | 'in-progress' | 'delivered';
  pickupLocation: string;
  deliveryAddress: string;
  deliveryTime: string;
  driverName?: string;
  eta?: string;
}

export default function CustomerPortal() {
  const [orders, setOrders] = useState<Order[]>([
    {
      id: '001',
      status: 'in-progress',
      pickupLocation: 'Walmart Best Price - Connaught Place, New Delhi',
      deliveryAddress: 'Karol Bagh, New Delhi, 110005',
      deliveryTime: '2:00 PM - 4:00 PM',
      driverName: 'Rajesh Kumar',
      eta: '2:30 PM'
    },
    {
      id: '002',
      status: 'delivered',
      pickupLocation: 'Walmart Best Price - Rohini, New Delhi',
      deliveryAddress: 'Karol Bagh, New Delhi, 110005',
      deliveryTime: '10:00 AM - 12:00 PM',
      driverName: 'Sunita Devi',
      eta: '11:45 AM'
    },
    {
      id: '003',
      status: 'assigned',
      pickupLocation: 'Walmart Best Price - Dwarka, New Delhi',
      deliveryAddress: 'Lajpat Nagar, New Delhi, 110024',
      deliveryTime: '4:00 PM - 6:00 PM',
      driverName: 'Amit Sharma',
      eta: '4:15 PM'
    },
    {
      id: '004',
      status: 'pending',
      pickupLocation: 'Walmart Best Price - Saket, New Delhi',
      deliveryAddress: 'Green Park, New Delhi, 110016',
      deliveryTime: '6:00 PM - 8:00 PM'
    }
  ]);

  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [newOrder, setNewOrder] = useState({
    deliveryAddress: '',
    deliveryTime: '',
    specialInstructions: ''
  });

  const handleCreateOrder = () => {
    if (newOrder.deliveryAddress && newOrder.deliveryTime) {
      const order: Order = {
        id: (orders.length + 1).toString().padStart(3, '0'),
        status: 'pending',
        pickupLocation: 'Walmart Best Price - Connaught Place, New Delhi',
        deliveryAddress: newOrder.deliveryAddress,
        deliveryTime: newOrder.deliveryTime,
      };

      setOrders([order, ...orders]);
      setNewOrder({ deliveryAddress: '', deliveryTime: '', specialInstructions: '' });
      setIsCreatingOrder(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-walmart-blue/5 relative overflow-hidden">
      {/* Enhanced animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-br from-walmart-blue/10 to-walmart-navy/5 rounded-full blur-3xl animate-float"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-gradient-to-br from-walmart-yellow/10 to-walmart-orange/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-20 left-1/3 w-80 h-80 bg-gradient-to-br from-walmart-blue/8 to-transparent rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }}></div>
        <div className="absolute top-1/3 right-1/4 w-64 h-64 bg-gradient-to-br from-walmart-orange/8 to-walmart-yellow/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '6s' }}></div>
      </div>

      <div className="relative z-10">
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          {/* Enhanced Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-4 bg-gradient-to-br from-walmart-blue to-walmart-navy rounded-2xl shadow-2xl">
                <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                  <span className="text-walmart-blue font-bold text-lg">W</span>
                </div>
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-walmart-navy to-walmart-blue bg-clip-text text-transparent">
                  Customer Portal
                </h1>
                <p className="text-gray-600 text-lg">
                  Manage your Walmart grocery deliveries with real-time updates across Delhi NCR
                </p>
              </div>
            </div>

            {/* Enhanced status indicators */}
            <div className="flex justify-center items-center gap-6 flex-wrap mb-6">
              <div className="flex items-center gap-2 bg-white/95 backdrop-blur-md rounded-full px-4 py-2 shadow-lg border-2 border-walmart-blue/40 hover:shadow-xl transition-all duration-300">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-semibold text-gray-700">Delhi NCR Operations</span>
              </div>
              <div className="flex items-center gap-2 bg-white/95 backdrop-blur-md rounded-full px-4 py-2 shadow-lg border-2 border-walmart-blue/40 hover:shadow-xl transition-all duration-300">
                <span className="text-2xl">🛒</span>
                <span className="text-sm font-semibold text-gray-700">Walmart Grocery</span>
              </div>
            </div>
          </div>

          {/* Enhanced Quick Actions - Premium Glassmorphism Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {/* Place New Order Card */}
            <Card className="border-0 bg-gradient-to-br from-white via-white to-blue-50/30 shadow-2xl hover:shadow-3xl transition-all duration-500 hover:-translate-y-2 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-walmart-blue/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <CardHeader className="relative z-10">
                <CardTitle className="flex items-center gap-3 text-xl text-gray-800">
                  <div className="p-3 bg-gradient-to-br from-walmart-blue to-walmart-navy rounded-xl shadow-lg">
                    <span className="text-2xl">🛒</span>
                  </div>
                  Place New Order
                </CardTitle>
                <p className="text-gray-600 text-base">Quick grocery delivery</p>
              </CardHeader>
              <CardContent className="relative z-10">
                <Button
                  onClick={() => setIsCreatingOrder(true)}
                  className="w-full bg-gradient-to-r from-walmart-blue to-walmart-navy hover:from-walmart-navy hover:to-walmart-blue text-white font-bold py-3 px-6 rounded-xl border-0 shadow-xl hover:shadow-2xl transition-all duration-300 text-base"
                >
                  <span className="flex items-center justify-center gap-2">
                    <span>Start Shopping</span>
                    <span className="text-lg">→</span>
                  </span>
                </Button>
              </CardContent>
            </Card>

            {/* Track Deliveries Card */}
            <Card className="border-0 bg-gradient-to-br from-white via-white to-green-50/30 shadow-2xl hover:shadow-3xl transition-all duration-500 hover:-translate-y-2 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-walmart-green/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <CardHeader className="relative z-10">
                <CardTitle className="flex items-center gap-3 text-xl text-gray-800">
                  <div className="p-3 bg-gradient-to-br from-walmart-green to-emerald-600 rounded-xl shadow-lg">
                    <span className="text-2xl">📍</span>
                  </div>
                  Track Deliveries
                </CardTitle>
                <p className="text-gray-600 text-base">Real-time order tracking</p>
              </CardHeader>
              <CardContent className="relative z-10">
                <Button
                  className="w-full bg-gradient-to-r from-walmart-green to-emerald-600 hover:from-emerald-600 hover:to-walmart-green text-white font-bold py-3 px-6 rounded-xl border-0 shadow-xl hover:shadow-2xl transition-all duration-300 text-base"
                >
                  <span className="flex items-center justify-center gap-2">
                    <span>View Live Map</span>
                    <span className="text-lg">🗺️</span>
                  </span>
                </Button>
              </CardContent>
            </Card>

            {/* Schedule Delivery Card */}
            <Card className="border-0 bg-gradient-to-br from-white via-white to-purple-50/30 shadow-2xl hover:shadow-3xl transition-all duration-500 hover:-translate-y-2 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-walmart-orange/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <CardHeader className="relative z-10">
                <CardTitle className="flex items-center gap-3 text-xl text-gray-800">
                  <div className="p-3 bg-gradient-to-br from-walmart-orange to-orange-600 rounded-xl shadow-lg">
                    <span className="text-2xl">⏰</span>
                  </div>
                  Schedule Delivery
                </CardTitle>
                <p className="text-gray-600 text-base">Flexible timing</p>
              </CardHeader>
              <CardContent className="relative z-10">
                <Button
                  className="w-full bg-gradient-to-r from-walmart-orange to-orange-600 hover:from-orange-600 hover:to-walmart-orange text-white font-bold py-3 px-6 rounded-xl border-0 shadow-xl hover:shadow-2xl transition-all duration-300 text-base"
                >
                  <span className="flex items-center justify-center gap-2">
                    <span>Change Time</span>
                    <span className="text-lg">📅</span>
                  </span>
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* New Order Form */}
          {isCreatingOrder && (
            <Card className="mb-8 border-0 shadow-2xl bg-white/90 backdrop-blur-md overflow-hidden relative ring-1 ring-white/30">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50/60 via-indigo-50/40 to-purple-50/30"></div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-200/30 to-purple-200/20 rounded-full -mr-16 -mt-16"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-br from-indigo-200/20 to-blue-200/20 rounded-full -ml-12 -mb-12"></div>
              <CardHeader className="relative z-10">
                <CardTitle className="text-gray-800 flex items-center gap-3 text-xl">
                  <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg shadow-lg">
                    <span className="text-white text-lg">📝</span>
                  </div>
                  Create New Order
                </CardTitle>
                <p className="text-gray-600 text-base">
                  Place a new grocery delivery order from your nearest Walmart store in Delhi NCR
                </p>
              </CardHeader>
              <CardContent className="space-y-4 relative z-10">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Delivery Address
                  </label>
                  <Input
                    placeholder="Enter your delivery address"
                    value={newOrder.deliveryAddress}
                    onChange={(e) => setNewOrder({ ...newOrder, deliveryAddress: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preferred Delivery Time
                  </label>
                  <Input
                    placeholder="e.g., 2:00 PM - 4:00 PM"
                    value={newOrder.deliveryTime}
                    onChange={(e) => setNewOrder({ ...newOrder, deliveryTime: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Special Instructions
                  </label>
                  <Input
                    placeholder="e.g., Leave at gate, ring doorbell"
                    value={newOrder.specialInstructions}
                    onChange={(e) => setNewOrder({ ...newOrder, specialInstructions: e.target.value })}
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={handleCreateOrder}
                    className="bg-gradient-to-r from-walmart-blue to-walmart-navy hover:from-blue-700 hover:to-blue-900 text-white font-bold shadow-lg transition-all duration-200 hover:scale-105"
                  >
                    Create Order
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setIsCreatingOrder(false)}
                    className="border-2 border-gray-300 text-gray-700 hover:bg-gray-100 hover:border-gray-400 font-semibold shadow-lg transition-all duration-200 hover:scale-105"
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Order Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card className="border-0 shadow-2xl bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 text-white overflow-hidden relative transform transition-all duration-300 hover:scale-105">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-12 -mb-12"></div>
              <div className="absolute top-2 right-2 w-2 h-2 bg-walmart-yellow rounded-full animate-pulse"></div>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-cyan-100 text-sm font-medium opacity-90">Total Orders</p>
                    <p className="text-3xl font-bold text-white">{orders.length}</p>
                  </div>
                  <div className="p-3 bg-white/20 rounded-full shadow-lg">
                    <span className="text-2xl">📦</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-2xl bg-gradient-to-br from-violet-500 via-purple-600 to-indigo-700 text-white overflow-hidden relative transform transition-all duration-300 hover:scale-105">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-12 -mb-12"></div>
              <div className="absolute top-2 right-2 w-2 h-2 bg-walmart-yellow rounded-full animate-pulse"></div>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-violet-100 text-sm font-medium opacity-90">Active Orders</p>
                    <p className="text-3xl font-bold text-white">{orders.filter(o => o.status !== 'delivered').length}</p>
                  </div>
                  <div className="p-3 bg-white/20 rounded-full shadow-lg">
                    <span className="text-2xl">🚚</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-2xl bg-gradient-to-br from-amber-400 via-yellow-500 to-orange-500 text-white overflow-hidden relative transform transition-all duration-300 hover:scale-105">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-12 -mb-12"></div>
              <div className="absolute top-2 right-2 w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-yellow-100 text-sm font-medium opacity-90">In Progress</p>
                    <p className="text-3xl font-bold text-white">{orders.filter(o => o.status === 'in-progress').length}</p>
                  </div>
                  <div className="p-3 bg-white/20 rounded-full shadow-lg">
                    <span className="text-2xl">🔄</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-2xl bg-gradient-to-br from-emerald-500 via-green-600 to-teal-700 text-white overflow-hidden relative transform transition-all duration-300 hover:scale-105">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-12 -mb-12"></div>
              <div className="absolute top-2 right-2 w-2 h-2 bg-walmart-yellow rounded-full animate-pulse"></div>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100 text-sm font-medium opacity-90">Delivered</p>
                    <p className="text-3xl font-bold text-white">{orders.filter(o => o.status === 'delivered').length}</p>
                  </div>
                  <div className="p-3 bg-white/20 rounded-full shadow-lg">
                    <span className="text-2xl">✅</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Orders List */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-100 rounded-lg">
                <span className="text-blue-600 text-xl">📋</span>
              </div>
              <h2 className="text-xl font-bold text-gray-900">Your Orders</h2>
              <Badge className="bg-blue-100 text-blue-800 border-blue-200 px-3 py-1 font-medium">
                {orders.length} total orders
              </Badge>
            </div>

            {orders.length === 0 ? (
              <Card className="border-0 shadow-2xl bg-white/95 backdrop-blur-md overflow-hidden relative ring-1 ring-white/40 p-12 text-center">
                <div className="absolute inset-0 bg-gradient-to-br from-white/80 via-blue-50/60 to-indigo-50/50 backdrop-blur-sm"></div>
                <div className="relative z-10">
                  <div className="p-6 bg-gradient-to-br from-walmart-blue/10 to-walmart-yellow/10 rounded-full w-32 h-32 mx-auto mb-6 flex items-center justify-center">
                    <span className="text-6xl">📦</span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-4">No Orders Yet</h3>
                  <p className="text-gray-600 text-lg mb-6">Start your first grocery delivery order from Walmart and enjoy fast, reliable service across Delhi NCR.</p>
                  <Button
                    onClick={() => setIsCreatingOrder(true)}
                    className="bg-gradient-to-r from-walmart-blue to-walmart-navy hover:from-walmart-navy hover:to-walmart-blue text-white font-bold text-lg px-8 py-3 shadow-lg transition-all duration-200 hover:scale-105"
                  >
                    Place Your First Order
                  </Button>
                </div>
              </Card>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => {
                  // Generate deterministic values based on order ID to avoid hydration mismatch
                  const orderNum = parseInt(order.id, 10) || 1;
                  const itemCount = (orderNum % 8) + 3; // Results in 3-10 items
                  const orderValue = ((orderNum * 347) % 2000) + 800; // Results in 800-2800 range

                  const getStatusColor = (status: string) => {
                    switch (status) {
                      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
                      case 'assigned': return 'bg-purple-100 text-purple-800 border-purple-300';
                      case 'in-progress': return 'bg-blue-100 text-blue-800 border-blue-300';
                      case 'delivered': return 'bg-green-100 text-green-800 border-green-300';
                      default: return 'bg-gray-100 text-gray-800 border-gray-300';
                    }
                  };

                  return (
                    <Card key={order.id} className="border-0 shadow-lg bg-white/95 backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          {/* Order Number Circle */}
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold shadow-md ${
                            order.status === 'delivered' 
                              ? 'bg-green-500 text-white' 
                              : order.status === 'in-progress'
                              ? 'bg-blue-500 text-white'
                              : order.status === 'assigned'
                              ? 'bg-purple-500 text-white'
                              : 'bg-gray-200 text-gray-700'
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
                              <div className="text-sm font-semibold text-blue-600">
                                {itemCount} items • ₹{orderValue.toLocaleString()}
                              </div>
                            </div>
                            <p className="text-sm text-gray-600 truncate mb-2">
                              📍 {order.deliveryAddress}
                            </p>
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                              <span className="flex items-center gap-1">
                                🕐 {order.deliveryTime}
                              </span>
                              {order.driverName && (
                                <span className="flex items-center gap-1">
                                  👤 {order.driverName}
                                </span>
                              )}
                              {order.eta && (
                                <span className="flex items-center gap-1">
                                  ⏱️ ETA: {order.eta}
                                </span>
                              )}
                            </div>
                            {order.pickupLocation && (
                              <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-800">
                                📦 From: {order.pickupLocation}
                              </div>
                            )}
                          </div>

                          {/* Actions */}
                          <div className="flex flex-col gap-2">
                            {order.status === 'delivered' ? (
                              <Button
                                size="sm"
                                variant="outline"
                                className="bg-green-50 border-green-300 text-green-700 hover:bg-green-100 text-xs px-3 py-1.5"
                              >
                                ✓ Delivered
                              </Button>
                            ) : (
                              <>
                                <Button
                                  size="sm"
                                  className="bg-blue-500 hover:bg-blue-600 text-white text-xs px-3 py-1.5"
                                >
                                  📍 Track
                                </Button>
                                <div className="flex gap-1">
                                  <Button 
                                    size="sm" 
                                    variant="outline" 
                                    className="text-xs px-2 py-1 border-orange-300 text-orange-600 hover:bg-orange-50"
                                  >
                                    📞
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline" 
                                    className="text-xs px-2 py-1 border-purple-300 text-purple-600 hover:bg-purple-50"
                                  >
                                    ⏰
                                  </Button>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
