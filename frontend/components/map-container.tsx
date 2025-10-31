'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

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

interface MapContainerProps {
  locations: MapLocation[];
  routes: RouteData[];
  center: [number, number];
  zoom: number;
}

export default function MapContainer({ locations, routes, center, zoom }: MapContainerProps) {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMapReady, setIsMapReady] = useState(false);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    // Create map instance
    const map = L.map(containerRef.current, {
      center,
      zoom,
      scrollWheelZoom: true,
      doubleClickZoom: true,
      dragging: true,
    });

    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    mapRef.current = map;
    setIsMapReady(true);

    // Cleanup function
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [center, zoom]);

  useEffect(() => {
    if (!mapRef.current || !isMapReady) return;

    // Clear existing markers and routes
    mapRef.current.eachLayer((layer) => {
      if (layer instanceof L.Marker || layer instanceof L.Polyline) {
        mapRef.current!.removeLayer(layer);
      }
    });

    // Add location markers
    locations.forEach((location) => {
      if (!mapRef.current) return;

      const iconHtml = getIconHtml(location.type, location.status);
      const customIcon = L.divIcon({
        html: iconHtml,
        className: 'custom-div-icon',
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

      const marker = L.marker([location.lat, location.lng], { icon: customIcon })
        .addTo(mapRef.current);

      marker.bindPopup(`
        <div class="p-2">
          <h3 class="font-medium text-gray-900">${location.title}</h3>
          <p class="text-sm text-gray-600">${location.description}</p>
          ${location.status ? `<span class="inline-block mt-1 px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">${location.status}</span>` : ''}
        </div>
      `);
    });

    // Add routes
    routes.forEach((route) => {
      if (!mapRef.current) return;

      const polyline = L.polyline(route.path, {
        color: route.color,
        weight: 4,
        opacity: route.status === 'active' ? 0.8 : 0.5,
        dashArray: route.status === 'planned' ? '10, 10' : undefined,
      }).addTo(mapRef.current);

      polyline.bindPopup(`
        <div class="p-2">
          <h3 class="font-medium text-gray-900">${route.driverName}</h3>
          <p class="text-sm text-gray-600">Route Status: ${route.status}</p>
        </div>
      `);
    });

  }, [locations, routes, isMapReady]);

  const getIconHtml = (type: string, status?: string) => {
    switch (type) {
      case 'warehouse':
        return '<div class="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">W</div>';
      case 'driver':
        const driverColor = status === 'active' ? 'bg-green-600' : 'bg-yellow-600';
        return `<div class="w-6 h-6 ${driverColor} rounded-full flex items-center justify-center text-white text-xs font-bold">🚚</div>`;
      case 'customer':
        return '<div class="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center text-white text-xs font-bold">📍</div>';
      default:
        return '<div class="w-6 h-6 bg-gray-600 rounded-full"></div>';
    }
  };

  return (
    <div className="h-full w-full">
      <div ref={containerRef} className="h-full w-full rounded-lg" />
      <style jsx>{`
        .custom-div-icon {
          background: transparent !important;
          border: none !important;
        }
      `}</style>
    </div>
  );
}
