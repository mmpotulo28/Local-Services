import React, { useState } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow, useAdvancedMarkerRef } from '@vis.gl/react-google-maps';
import { dummyServices, Service } from '@/lib/data';
import { Star, ShieldCheck } from 'lucide-react';

const API_KEY = process.env.GOOGLE_MAPS_PLATFORM_KEY || '';

interface MapScreenProps {
  onServiceClick: (service: Service) => void;
}

const MarkerWithInfo = ({ service, onClick }: { service: Service; onClick: () => void }) => {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [open, setOpen] = useState(false);

  return (
    <>
      <AdvancedMarker ref={markerRef} position={service.location} onClick={() => setOpen(true)}>
        <Pin background="var(--emerald)" glyphColor="#fff" borderColor="var(--emerald)" />
      </AdvancedMarker>
      {open && (
        <InfoWindow anchor={marker} onCloseClick={() => setOpen(false)} style={{ padding: 0 }}>
          <div 
            className="w-48 cursor-pointer flex flex-col p-1"
            onClick={() => {
              setOpen(false);
              onClick();
            }}
          >
            <div className="h-24 w-full relative rounded-t-[8px] overflow-hidden">
              <img src={service.coverImage} className="w-full h-full object-cover" alt="" />
              {service.verified && (
                <div className="absolute top-1 right-1 bg-emerald-500/90 backdrop-blur-sm text-white px-1.5 py-0.5 rounded-full text-[9px] font-[700] uppercase">
                  <ShieldCheck className="w-2.5 h-2.5 inline mr-0.5" /> Verified
                </div>
              )}
            </div>
            <div className="p-2 bg-white rounded-b-[8px]">
              <h3 className="text-[12px] font-[700] leading-tight text-[var(--zinc-900)] mb-1 line-clamp-1">{service.title}</h3>
              <div className="flex justify-between items-center text-[10px]">
                <span className="font-[600] text-[var(--zinc-500)] line-clamp-1 flex-1 pr-2">{service.provider}</span>
                <span className="font-[800] text-[var(--emerald)]">R{service.price}</span>
              </div>
              <div className="flex items-center gap-1 mt-1 text-[10px] font-[600] text-[var(--zinc-600)]">
                <Star className="w-2.5 h-2.5 fill-[var(--amber)] text-[var(--amber)]" />
                <span>{service.rating}</span>
                <span className="font-[400] text-[var(--zinc-400)]">({service.reviewsCount})</span>
              </div>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

export default function MapScreen({ onServiceClick }: MapScreenProps) {
  const hasValidKey = Boolean(API_KEY);

  if (!hasValidKey) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 bg-[var(--bg)] text-center h-full">
        <h2 className="text-[18px] font-[800] text-[var(--zinc-900)] mb-2">Google Maps API Key Required</h2>
        <p className="text-[14px] text-[var(--zinc-500)] mb-4">Please add your GOOGLE_MAPS_PLATFORM_KEY to the secrets to enable map view.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 w-full h-full relative">
      <APIProvider apiKey={API_KEY} version="weekly">
        <Map
          defaultCenter={{ lat: -26.11, lng: 28.05 }}
          defaultZoom={12}
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
          gestureHandling="greedy"
          disableDefaultUI={true}
        >
          {dummyServices.map((service) => (
            <MarkerWithInfo 
              key={service.id} 
              service={service} 
              onClick={() => onServiceClick(service)} 
            />
          ))}
        </Map>
      </APIProvider>
    </div>
  );
}
