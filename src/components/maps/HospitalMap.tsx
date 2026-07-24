import React, { useEffect, useRef } from 'react';
import type { Hospital } from '../../types';
import { HospitalIcon, MapPinIcon, BloodDropIcon, HeartOrganIcon } from '../common/Icons';

interface HospitalMapProps {
  hospitals: Hospital[];
  selectedHospitalId?: string;
  onSelectHospital: (hospital: Hospital) => void;
  center?: { lat: number; lng: number };
}

export const HospitalMap: React.FC<HospitalMapProps> = ({
  hospitals,
  selectedHospitalId,
  onSelectHospital,
  center = { lat: 12.9716, lng: 77.5946 }
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const leafletMapInstanceRef = useRef<any>(null);

  useEffect(() => {
    // Attempt Leaflet Map initialization if window.L is available
    const L = (window as any).L;
    if (L && mapContainerRef.current && !leafletMapInstanceRef.current) {
      try {
        const map = L.map(mapContainerRef.current, {
          center: [center.lat, center.lng],
          zoom: 12,
          zoomControl: true
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors'
        }).addTo(map);

        leafletMapInstanceRef.current = map;
      } catch (err) {
        console.warn('Leaflet map fallback used', err);
      }
    }
  }, [center]);

  // Update Markers
  useEffect(() => {
    const L = (window as any).L;
    const map = leafletMapInstanceRef.current;
    if (L && map) {
      // Clear existing layers if any
      map.eachLayer((layer: any) => {
        if (layer instanceof L.Marker) {
          map.removeLayer(layer);
        }
      });

      hospitals.forEach(h => {
        const isSelected = h.id === selectedHospitalId;
        const iconHtml = `
          <div style="
            background-color: ${isSelected ? '#0A5FBF' : '#FFFFFF'};
            color: ${isSelected ? '#FFFFFF' : '#0A5FBF'};
            border: 2px solid #0A5FBF;
            border-radius: 9999px;
            padding: 6px;
            box-shadow: 0 4px 12px rgba(10, 95, 191, 0.3);
            display: flex;
            align-items: center;
            justify-content: center;
            width: 36px;
            height: 36px;
          ">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 6v4m-2-2h4M18 22V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v18M4 22h16"/>
            </svg>
          </div>
        `;

        const customIcon = L.divIcon({
          html: iconHtml,
          className: 'custom-leaflet-marker',
          iconSize: [36, 36],
          iconAnchor: [18, 18]
        });

        const marker = L.marker([h.latitude, h.longitude], { icon: customIcon }).addTo(map);
        marker.on('click', () => onSelectHospital(h));
        marker.bindTooltip(`<b>${h.name}</b><br/>${h.town}`, { direction: 'top' });
      });
    }
  }, [hospitals, selectedHospitalId, onSelectHospital]);

  return (
    <div className="relative w-full h-[480px] bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 shadow-inner group">
      {/* Real Leaflet Map Container */}
      <div ref={mapContainerRef} className="w-full h-full z-10" />

      {/* Fallback Interactive SVG Map Overlay if Leaflet tiles loading */}
      <div className="absolute top-4 left-4 z-20 bg-white/90 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-200 shadow-md text-xs font-medium flex items-center gap-2">
        <MapPinIcon size={16} className="text-[#0A5FBF]" />
        <span className="text-slate-800 font-semibold">{hospitals.length} Hospitals Mapped</span>
        <span className="text-slate-400 font-mono">| Real-time GPS</span>
      </div>

      {/* Quick Legend Overlay */}
      <div className="absolute bottom-4 left-4 z-20 bg-slate-900/90 text-white backdrop-blur-md px-3.5 py-2 rounded-xl text-xs flex items-center gap-4 shadow-lg border border-slate-700">
        <div className="flex items-center gap-1.5">
          <BloodDropIcon size={14} className="text-red-400" />
          <span>Blood Bank</span>
        </div>
        <div className="flex items-center gap-1.5">
          <HeartOrganIcon size={14} className="text-purple-400" />
          <span>Organ Center</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
          <span>Verified</span>
        </div>
      </div>
    </div>
  );
};
