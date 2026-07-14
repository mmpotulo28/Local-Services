import React from 'react';
import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { MapPin } from 'lucide-react';

const API_KEY = process.env.GOOGLE_MAPS_PLATFORM_KEY || '';

interface LocationMapProps {
  location: { lat: number; lng: number };
  distance: string;
}

export default function LocationMap({ location, distance }: LocationMapProps) {
  const hasValidKey = Boolean(API_KEY);

  if (!hasValidKey) {
    return (
      <div className="h-[180px] bg-gray-100 rounded-[16px] flex flex-col items-center justify-center p-4 text-center border border-[var(--border)]">
        <MapPin className="w-8 h-8 text-gray-400 mb-2" />
        <p className="text-[12px] text-[var(--zinc-500)] font-[500]">Map view unavailable</p>
        <p className="text-[10px] text-[var(--zinc-400)] mt-1">API key missing</p>
      </div>
    );
  }

  return (
    <div className="h-[180px] w-full rounded-[16px] overflow-hidden border border-[var(--border)] shadow-sm relative">
      <APIProvider apiKey={API_KEY} version="weekly">
        <Map
          defaultCenter={location}
          defaultZoom={14}
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
          disableDefaultUI={true}
          gestureHandling="cooperative"
        >
          <AdvancedMarker position={location}>
            <Pin background="var(--emerald)" glyphColor="#fff" borderColor="var(--emerald)" />
          </AdvancedMarker>
        </Map>
      </APIProvider>
      <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full shadow-md flex items-center gap-1.5 border border-white/50">
        <MapPin className="w-3 h-3 text-[var(--emerald)]" />
        <span className="text-[11px] font-[700] text-[var(--zinc-800)] tracking-tight">{distance}</span>
      </div>
    </div>
  );
}
