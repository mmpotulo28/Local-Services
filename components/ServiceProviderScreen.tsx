import React, { useMemo } from 'react';
import { ChevronLeft, Star, MapPin, ShieldCheck, Phone, Mail } from 'lucide-react';
import { dummyServices, Service } from '@/lib/data';
import LocationMap from './LocationMap';

interface Props {
  providerName: string;
  onBack: () => void;
  onServiceClick: (service: Service) => void;
  onMessage?: () => void;
}

export default function ServiceProviderScreen({ providerName, onBack, onServiceClick, onMessage }: Props) {
  // Derive provider stats from their services
  const providerServices = useMemo(() => dummyServices.filter(s => s.provider === providerName), [providerName]);
  
  if (providerServices.length === 0) return null;
  
  const mainService = providerServices[0];
  const avgRating = (providerServices.reduce((acc, s) => acc + s.rating, 0) / providerServices.length).toFixed(1);
  const totalReviews = providerServices.reduce((acc, s) => acc + s.reviewsCount, 0);

  return (
    <div className="flex-1 flex flex-col bg-[var(--bg)] overflow-hidden relative">
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-20">
        <button 
          onClick={onBack}
          className="w-10 h-10 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center text-[var(--zinc-900)] shadow-sm border border-white/20"
        >
          <ChevronLeft className="w-5 h-5 ml-[-2px]" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto pb-10 md:p-8">
        <div className="max-w-5xl mx-auto">
          {/* Header Banner */}
          <div className="h-[200px] bg-gray-100 relative md:rounded-[20px] overflow-hidden mb-6 shadow-sm">
            <img src={mainService.coverImage} alt="" className="w-full h-full object-cover opacity-80" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />
          </div>

          <div className="md:grid md:grid-cols-2 md:gap-8 md:items-start px-5 md:px-0">
            {/* Left Column: Profile Card & Location Map */}
            <div className="flex flex-col gap-6">
              <div className="flex flex-col items-center md:items-start text-center md:text-left -mt-16 md:mt-0 relative z-10">
                <div className="w-24 h-24 bg-white rounded-full shadow-md border-4 border-white flex items-center justify-center text-[32px] font-[800] text-[var(--zinc-400)] mb-3 relative">
                  {providerName[0]}
                </div>

                <div className="flex justify-between items-start mb-2 w-full">
                  <div className="w-full">
                    <h1 className="text-[24px] font-[900] text-[var(--zinc-900)] tracking-tight leading-tight">{providerName}</h1>
                    {mainService.verified && (
                      <div className="inline-flex items-center gap-1 mt-2.5 text-[11px] font-[700] text-[var(--emerald)] uppercase tracking-wide bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                        <ShieldCheck className="w-3.5 h-3.5" /> Verified Business
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-center md:justify-start gap-4 mt-4 text-[13px] font-[500] text-[var(--zinc-600)] pb-5 border-b border-[var(--border)] w-full">
                  <div className="flex items-center gap-1.5">
                    <Star className="w-4 h-4 fill-[var(--amber)] text-[var(--amber)]" />
                    <span className="font-[700] text-[var(--zinc-900)]">{avgRating}</span>
                    <span>({totalReviews} reviews)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[var(--zinc-400)]" />
                    {mainService.distance}
                  </div>
                </div>

                <div className="py-5 flex gap-3 w-full">
                  <button className="flex-1 bg-white border border-[var(--border)] rounded-[12px] py-2.5 flex items-center justify-center gap-2 text-[13px] font-[600] text-[var(--zinc-700)] shadow-sm hover:bg-gray-50 transition-colors">
                    <Phone className="w-4 h-4" /> Call
                  </button>
                  <button 
                    onClick={onMessage}
                    className="flex-1 bg-white border border-[var(--border)] rounded-[12px] py-2.5 flex items-center justify-center gap-2 text-[13px] font-[600] text-[var(--zinc-700)] shadow-sm hover:bg-gray-50 transition-colors"
                  >
                    <Mail className="w-4 h-4" /> Message
                  </button>
                </div>
              </div>

              <div className="py-6 border-t md:border-none border-[var(--border)]">
                <h2 className="text-[16px] font-[800] text-[var(--zinc-900)] tracking-tight mb-3">Service Area</h2>
                <LocationMap location={mainService.location} distance={mainService.distance} />
              </div>
            </div>

            {/* Right Column: Services Offered */}
            <div className="py-6 md:py-0">
              <h2 className="text-[16px] font-[800] text-[var(--zinc-900)] tracking-tight mb-4">Services offered ({providerServices.length})</h2>
              <div className="flex flex-col gap-4">
                {providerServices.map(service => (
                  <div 
                    key={service.id}
                    onClick={() => onServiceClick(service)}
                    className="bg-white border border-[var(--border)] rounded-[16px] p-3 flex gap-4 cursor-pointer hover:shadow-md transition-shadow"
                  >
                    <img src={service.coverImage} alt={service.title} className="w-24 h-24 object-cover rounded-[10px]" />
                    <div className="flex-1 py-1 flex flex-col justify-between">
                      <div>
                        <h3 className="text-[14px] font-[700] text-[var(--zinc-900)] leading-snug line-clamp-2">{service.title}</h3>
                        <div className="flex items-center gap-1 mt-1 text-[11px] text-[var(--zinc-500)]">
                          <Star className="w-3 h-3 fill-[var(--amber)] text-[var(--amber)]" />
                          <span className="font-[600] text-[var(--zinc-700)]">{service.rating}</span>
                          <span>({service.reviewsCount})</span>
                        </div>
                      </div>
                      <div className="text-[14px] font-[800] text-[var(--emerald)]">R{service.price}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
