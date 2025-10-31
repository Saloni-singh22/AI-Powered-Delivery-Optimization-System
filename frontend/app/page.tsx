"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import {
  Truck,
  MapPin,
  Clock,
  DollarSign,
  TrendingUp,
  Zap,
  Users,
  BarChart3,
  ArrowRight,
  CheckCircle,
  Globe,
  Sparkles,
  Target,
  Award,
  ShoppingCart,
  Car,
  Bike,
  Package
} from "lucide-react";

// Animated counter component
const AnimatedCounter = ({ value, duration = 2000 }: { value: number; duration?: number }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    const increment = end / (duration / 16);

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [value, duration]);

  return <span>{count.toLocaleString()}</span>;
};

// Floating animation component
const FloatingCard = ({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) => {
  return (
    <div
      className="animation-float"
      style={{
        animationDelay: `${delay}s`,
        animationDuration: "6s"
      }}
    >
      {children}
    </div>
  );
};

export default function HomePage() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const stats = [
    { icon: DollarSign, label: "Annual Savings", value: 4000, suffix: "Cr", prefix: "₹", color: "text-walmart-green" },
    { icon: Clock, label: "Optimization Time", value: 0.3, suffix: "s", color: "text-walmart-blue" },
    { icon: TrendingUp, label: "Efficiency Improvement", value: 25, suffix: "%", color: "text-walmart-orange" },
    { icon: Users, label: "Routes Optimized", value: 47000, suffix: "+", color: "text-walmart-yellow" },
  ];

  const features = [
    {
      icon: Zap,
      title: "0.3 Second Optimization",
      description: "Neo4j graph database powers lightning-fast route calculations - 50x faster than traditional systems",
      color: "from-walmart-blue to-walmart-navy"
    },
    {
      icon: Globe,
      title: "Self-Healing Network",
      description: "Routes adapt automatically to traffic, weather, and customer changes like a living organism",
      color: "from-walmart-green to-emerald-600"
    },
    {
      icon: Target,
      title: "Real-Time Flexibility",
      description: "Customers can modify orders post-placement, triggering instant network-wide reoptimization",
      color: "from-walmart-orange to-orange-600"
    },
    {
      icon: Award,
      title: "₹500M Opportunity",
      description: "15% efficiency improvement on Walmart's ₹15B logistics spend creates massive competitive advantage",
      color: "from-walmart-yellow to-yellow-600"
    }
  ];

  const demoFlow = [
    { icon: ShoppingCart, title: "Customer Places Order", description: "Groceries with delivery preferences" },
    { icon: Clock, title: "Customer Changes Time", description: "Delivery window updated in real-time" },
    { icon: Sparkles, title: "Neo4j Optimization", description: "47 routes recalculated in 0.3 seconds" },
    { icon: CheckCircle, title: "₹2,300 Saved", description: "Immediate efficiency gains" }
  ];

  const vehicles = [
    { icon: Car, count: 12, type: "Cars", color: "bg-walmart-blue/10 text-walmart-blue border-walmart-blue/20" },
    { icon: Bike, count: 8, type: "Bikes", color: "bg-walmart-green/10 text-walmart-green border-walmart-green/20" },
    { icon: Truck, count: 5, type: "Trucks", color: "bg-walmart-orange/10 text-walmart-orange border-walmart-orange/20" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-walmart-yellow/5 via-walmart-blue/8 to-walmart-green/5 relative overflow-hidden">
      {/* Enhanced animated background elements with more Walmart colors */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-br from-walmart-blue/12 to-walmart-navy/8 rounded-full blur-3xl animate-float"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-gradient-to-br from-walmart-yellow/12 to-walmart-orange/8 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-20 left-1/3 w-80 h-80 bg-gradient-to-br from-walmart-green/10 to-walmart-blue/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }}></div>
        <div className="absolute top-1/3 right-1/4 w-64 h-64 bg-gradient-to-br from-walmart-orange/10 to-walmart-yellow/8 rounded-full blur-3xl animate-float" style={{ animationDelay: '6s' }}></div>
        <div className="absolute bottom-40 right-10 w-56 h-56 bg-gradient-to-br from-walmart-green/8 to-emerald-500/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '8s' }}></div>
      </div>

      <div className="relative z-10">
        {/* Hero Section */}
        <section className="relative pt-20 pb-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto text-center">
            <div className={`transform transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-walmart-blue/10 to-walmart-yellow/10 border-2 border-walmart-blue/40 text-walmart-blue text-sm font-medium mb-8 walmart-card-enhanced">
                <Sparkles className="w-4 h-4 mr-2" />
                Walmart Sparkathon 2025
              </div>

              <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6">
                <span className="walmart-text-gradient">
                  AI-Powered
                </span>
                <br />
                <span className="text-gray-800">Self Healing Delivery</span>
              </h1>

              <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto">
                Transform Walmart&apos;s biggest cost into competitive advantage with{" "}
                <span className="font-semibold text-blue-600">0.3-second route optimization</span>{" "}
                across <span className="font-semibold text-green-600">47,000+ routes</span>
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Link href="/dispatcher">
                  <Button size="lg" className="btn-walmart px-8 py-4 text-lg font-semibold">
                    Launch Demo
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <Link href="/customer">
                  <Button size="lg" variant="outline" className="px-8 py-4 text-lg">
                    Try Customer Portal
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Enhanced Stats Section with Premium Glassmorphism */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <FloatingCard key={index} delay={index * 0.2}>
                  <Card className="border-0 bg-gradient-to-br from-white via-white to-blue-50/30 shadow-2xl hover:shadow-3xl transition-all duration-500 hover:-translate-y-2 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-walmart-blue/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <CardContent className="p-6 relative z-10 text-center">
                      <div className="p-3 bg-gradient-to-br from-walmart-blue to-walmart-navy rounded-xl shadow-lg mb-4 w-fit mx-auto">
                        <stat.icon className={`w-8 h-8 text-white`} />
                      </div>
                      <div className="text-3xl font-bold text-gray-900 mb-2 text-center">
                        {stat.prefix && <span>{stat.prefix}</span>}
                        {stat.value < 1 ? stat.value : <AnimatedCounter value={stat.value} />}
                        {stat.suffix}
                      </div>
                      <div className="text-sm text-gray-600 font-medium text-center">{stat.label}</div>
                    </CardContent>
                  </Card>
                </FloatingCard>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Revolutionary Features
              </h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Breakthrough innovation that turns logistics costs into competitive advantage
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {features.map((feature, index) => (
                <FloatingCard key={index} delay={index * 0.3}>
                  <Card className="border-0 bg-gradient-to-br from-white via-white to-blue-50/30 shadow-2xl hover:shadow-3xl transition-all duration-500 hover:-translate-y-2 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-walmart-blue/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <CardHeader className="relative z-10">
                      <div className={`p-3 bg-gradient-to-br ${feature.color} rounded-xl shadow-lg mb-4`}>
                        <feature.icon className="w-6 h-6 text-white" />
                      </div>
                      <CardTitle className="text-xl font-semibold text-gray-900">
                        {feature.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="relative z-10">
                      <CardDescription className="text-gray-600 text-base">
                        {feature.description}
                      </CardDescription>
                    </CardContent>
                  </Card>
                </FloatingCard>
              ))}
            </div>
          </div>
        </section>

        {/* Demo Flow Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-walmart-blue via-walmart-navy to-walmart-green">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-white mb-4">
                The Magic Moment
              </h2>
              <p className="text-xl text-blue-100 max-w-2xl mx-auto">
                Watch how a simple customer change triggers network-wide optimization
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {demoFlow.map((step, index) => {
                const colors = [
                  'text-walmart-blue',
                  'text-walmart-orange',
                  'text-walmart-yellow',
                  'text-walmart-green'
                ];
                const bgColors = [
                  'bg-walmart-blue/10 border-walmart-blue/20',
                  'bg-walmart-orange/10 border-walmart-orange/20',
                  'bg-walmart-yellow/10 border-walmart-yellow/20',
                  'bg-walmart-green/10 border-walmart-green/20'
                ];
                return (
                  <div key={index} className="text-center">
                    <div className="relative">
                      <div className={`w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 border-2 ${bgColors[index]}`}>
                        <step.icon className={`w-8 h-8 ${colors[index]}`} />
                      </div>
                      {index < demoFlow.length - 1 && (
                        <div className="hidden md:block absolute top-8 left-full w-full">
                          <ArrowRight className="w-6 h-6 text-white/70 mx-auto" />
                        </div>
                      )}
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2">{step.title}</h3>
                    <p className="text-blue-100 text-sm">{step.description}</p>
                  </div>
                );
              })}
            </div>

            <div className="text-center mt-12">
              <Link href="/dispatcher">
                <Button className="bg-walmart-yellow text-walmart-navy hover:bg-yellow-300 font-semibold px-8 py-3 text-lg shadow-xl">
                  <Globe className="w-5 h-5 mr-2" />
                  View Live Map & Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Enhanced Vehicle Fleet Section */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Live Fleet Status
              </h2>
              <p className="text-gray-600">
                Real-time tracking of all delivery vehicles in the network
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {vehicles.map((vehicle, index) => {
                const gradients = [
                  'from-walmart-blue to-walmart-navy',
                  'from-walmart-green to-emerald-600',
                  'from-walmart-orange to-orange-600'
                ];
                const hoverBg = [
                  'from-walmart-blue/5 to-transparent',
                  'from-walmart-green/5 to-transparent',
                  'from-walmart-orange/5 to-transparent'
                ];
                return (
                  <FloatingCard key={index} delay={index * 0.2}>
                    <Card className="border-0 bg-gradient-to-br from-white via-white to-blue-50/30 shadow-2xl hover:shadow-3xl transition-all duration-500 hover:-translate-y-2 relative overflow-hidden group">
                      <div className={`absolute inset-0 bg-gradient-to-br ${hoverBg[index]} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
                      <CardContent className="p-6 text-center relative z-10">
                        <div className={`p-3 bg-gradient-to-br ${gradients[index]} rounded-xl shadow-lg mb-4 w-fit mx-auto`}>
                          <vehicle.icon className="w-8 h-8 text-white" />
                        </div>
                        <div className="text-3xl font-bold text-gray-900 mb-2">
                          <AnimatedCounter value={vehicle.count} duration={1500} />
                        </div>
                        <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border-2 ${vehicle.color}`}>
                          {vehicle.type} Active
                        </div>
                      </CardContent>
                    </Card>
                  </FloatingCard>
                );
              })}
            </div>
          </div>
        </section>

        {/* Enhanced CTA Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-walmart-blue via-walmart-navy to-walmart-green">
          <div className="max-w-4xl mx-auto text-center">
            <Package className="w-20 h-20 text-walmart-yellow mx-auto mb-8" />
            <h2 className="text-4xl font-bold text-white mb-6">
              Ready to Transform Walmart Delivery?
            </h2>
            <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
              From 47 routes to 47,000 routes. From Delhi to nationwide.
              This is not just optimization - it is competitive advantage.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/dispatcher">
                <Button size="lg" className="px-8 py-4 text-lg bg-walmart-yellow text-walmart-navy hover:bg-yellow-300 font-semibold shadow-xl">
                  Launch Demo
                  <BarChart3 className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link href="/customer">
                <Button size="lg" variant="outline" className="px-8 py-4 text-lg bg-white/10 text-white border-white/30 hover:bg-white/20 backdrop-blur-sm">
                  Try Customer Experience
                  <MapPin className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
