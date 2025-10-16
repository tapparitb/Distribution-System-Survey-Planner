// Fix: Add a triple-slash directive to include Google Maps type definitions.
/// <reference types="google.maps" />

import React, { useEffect, useRef } from 'react';
import { Pole, Cable, Tool } from '../types';
import { useGoogleMapsApi } from '../hooks/useGoogleMapsApi';

interface MapWrapperProps {
  poles: Pole[];
  cables: Cable[];
  onMapClick: (coords: google.maps.LatLngLiteral) => void;
  onPoleClick: (poleId: string) => void;
  onCableClick: (cableId: string) => void;
  selectedTool: Tool;
  cableStartPoleId: string | null;
}

const MapWrapper: React.FC<MapWrapperProps> = ({
  poles,
  cables,
  onMapClick,
  onPoleClick,
  onCableClick,
  selectedTool,
  cableStartPoleId,
}) => {
  const { isLoaded, error } = useGoogleMapsApi();
  const mapRef = useRef<HTMLDivElement>(null);
  const googleMapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<Map<string, google.maps.Marker>>(new Map());
  const polylinesRef = useRef<Map<string, google.maps.Polyline>>(new Map());

  // Initialize map
  useEffect(() => {
    if (isLoaded && mapRef.current && !googleMapRef.current) {
      const map = new google.maps.Map(mapRef.current, {
        center: { lat: 40.7128, lng: -74.0060 }, // Default to NYC
        zoom: 13,
        mapTypeId: 'satellite',
        disableDefaultUI: true,
        zoomControl: true,
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: false,
        styles: [
          { elementType: 'geometry', stylers: [{ color: '#242f3e' }] },
          { elementType: 'labels.text.stroke', stylers: [{ color: '#242f3e' }] },
          { elementType: 'labels.text.fill', stylers: [{ color: '#746855' }] },
          // ... more styles for dark theme
        ],
      });
      map.addListener('click', (e: google.maps.MapMouseEvent) => {
        if (e.latLng) {
          onMapClick(e.latLng.toJSON());
        }
      });
      googleMapRef.current = map;
    }
  }, [isLoaded, onMapClick]);
  
  // Update map cursor based on selected tool
  useEffect(() => {
      if (googleMapRef.current) {
          let cursor = 'grab';
          if (selectedTool === 'POLE') cursor = 'crosshair';
          if (selectedTool === 'CABLE') cursor = 'pointer';
          googleMapRef.current.setOptions({ draggableCursor: cursor });
      }
  }, [selectedTool]);

  // Sync poles with markers
  useEffect(() => {
    if (!googleMapRef.current) return;
    
    const currentMarkers = markersRef.current;
    const poleIds = new Set(poles.map(p => p.id));

    // Remove old markers
    for (const [id, marker] of currentMarkers.entries()) {
      if (!poleIds.has(id)) {
        marker.setMap(null);
        currentMarkers.delete(id);
      }
    }

    // Add/Update markers
    poles.forEach(pole => {
      const isStartNode = cableStartPoleId === pole.id;
      const icon = {
        path: google.maps.SymbolPath.CIRCLE,
        scale: isStartNode ? 10 : 7,
        fillColor: isStartNode ? '#34D399' : '#FBBF24',
        fillOpacity: 1,
        strokeWeight: 1,
        strokeColor: '#FFFFFF',
      };

      if (currentMarkers.has(pole.id)) {
        const marker = currentMarkers.get(pole.id)!;
        marker.setPosition(pole.position);
        marker.setIcon(icon);
      } else {
        const marker = new google.maps.Marker({
          position: pole.position,
          map: googleMapRef.current,
          title: pole.name,
          icon: icon,
        });
        marker.addListener('click', () => onPoleClick(pole.id));
        currentMarkers.set(pole.id, marker);
      }
    });
  }, [poles, onPoleClick, cableStartPoleId]);

  // Sync cables with polylines
  useEffect(() => {
    if (!googleMapRef.current) return;

    const currentPolylines = polylinesRef.current;
    const cableIds = new Set(cables.map(c => c.id));
    const poleMap = new Map(poles.map(p => [p.id, p]));

    // Remove old polylines
    for (const [id, polyline] of currentPolylines.entries()) {
      if (!cableIds.has(id)) {
        polyline.setMap(null);
        currentPolylines.delete(id);
      }
    }

    // Add/Update polylines
    cables.forEach(cable => {
      const startPole = poleMap.get(cable.startPoleId);
      const endPole = poleMap.get(cable.endPoleId);
      if (!startPole || !endPole) return;

      const path = [startPole.position, endPole.position];
      
      if (currentPolylines.has(cable.id)) {
        currentPolylines.get(cable.id)!.setPath(path);
      } else {
        const polyline = new google.maps.Polyline({
          path,
          geodesic: true,
          strokeColor: '#FFFFFF',
          strokeOpacity: 0.8,
          strokeWeight: 3,
          map: googleMapRef.current,
        });
        polyline.addListener('click', () => onCableClick(cable.id));
        currentPolylines.set(cable.id, polyline);
      }
    });
  }, [cables, poles, onCableClick]);

  if (error) return <div className="flex items-center justify-center h-full bg-red-900 text-white">Error loading Google Maps: {error.message}</div>;
  if (!isLoaded) return <div className="flex items-center justify-center h-full bg-gray-900 text-white">Loading Map...</div>;

  return <div ref={mapRef} className="w-full h-full" />;
};

export default MapWrapper;