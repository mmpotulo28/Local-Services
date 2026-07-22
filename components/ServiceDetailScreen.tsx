import React, { useState } from 'react';
import { Service } from '@/lib/data';
import { ChevronLeft, Star, ShieldCheck, MapPin, Share, Heart } from 'lucide-react';
import ProviderProfile from './ProviderProfile';
import LocationMap from './LocationMap';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/lib/store';

interface Props {
  service: Service;
  onBack: () => void;
  onViewReviews: () => void;
  onViewProvider: () => void;
  isFavorite: boolean;
  onToggleFavorite: (e: React.MouseEvent) => void;
}

export default function ServiceDetailScreen({ service, onBack, onViewReviews, onViewProvider, isFavorite, onToggleFavorite }: Props) {
  const [showBooking, setShowBooking] = useState(false);
  const { isGuest, setShowUpgradeModal } = useAuthStore();

  if (showBooking) {
    return <ProviderProfile service={service} onBack={() => setShowBooking(false)} />;
  }

  const handleBook = () => {
    if (isGuest) {
      setShowUpgradeModal(true);
    } else {
      setShowBooking(true);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-white overflow-hidden relative">
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-20">
        <button 
          onClick={onBack}
          className="w-10 h-10 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center text-[var(--zinc-900)] shadow-sm border border-white/20"
        >
          <ChevronLeft className="w-5 h-5 ml-[-2px]" />
        </button>
        <div className="flex gap-2">
          <button className="w-10 h-10 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center text-[var(--zinc-900)] shadow-sm border border-white/20">
            <Share className="w-4 h-4" />
          </button>
          <button 
            onClick={onToggleFavorite}
            className="w-10 h-10 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center text-[var(--zinc-900)] shadow-sm border border-white/20"
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-[var(--emerald)] text-[var(--emerald)]' : ''}`} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-24 md:p-8">
        <div className="max-w-5xl mx-auto md:grid md:grid-cols-2 md:gap-8 md:items-start">
          
          {/* Column 1: Gallery & Location */}
          <div className="flex flex-col gap-6">
            {/* Gallery */}
            <div className="h-[280px] md:h-[380px] w-full flex overflow-x-auto snap-x snap-mandatory scrollbar-hide md:rounded-[20px] md:shadow-md relative overflow-hidden">
              {service.gallery.map((img, i) => (
                <div key={i} className="w-full h-full flex-shrink-0 snap-start relative">
                  <img src={img} alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                </div>
              ))}
            </div>

            <div className="hidden md:block">
              <h2 className="text-[15px] font-[800] text-[var(--zinc-900)] mb-3 tracking-tight">Location</h2>
              <LocationMap location={service.location} distance={service.distance} />
            </div>
          </div>

          {/* Column 2: Details */}
          <div className="px-5 pt-5 -mt-6 md:mt-0 md:px-0 bg-white relative rounded-t-[24px] md:rounded-none">
            <div className="flex justify-between items-start mb-2">
              <h1 className="text-[22px] font-[800] text-[var(--zinc-900)] tracking-tight leading-tight max-w-[75%]">{service.title}</h1>
              <div className="flex flex-col items-end pt-1">
                <span className="text-[18px] font-[900] text-[var(--emerald)]">R{service.price}</span>
                <span className="text-[9px] font-[700] text-[var(--zinc-400)] uppercase tracking-wide">Base Rate</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[13px] font-[600] text-[var(--zinc-600)] mb-5">
              <Star className="w-4 h-4 fill-[var(--amber)] text-[var(--amber)]" />
              <span>{service.rating}</span>
              <span className="text-[var(--zinc-400)] font-[400] underline decoration-zinc-300 underline-offset-2 cursor-pointer" onClick={onViewReviews}>({service.reviewsCount} reviews)</span>
            </div>

            <div 
              onClick={onViewProvider}
              className="flex items-center gap-3 p-3 border border-[var(--border)] rounded-[16px] mb-6 bg-[var(--card)] shadow-sm cursor-pointer hover:border-[var(--emerald)] transition-colors group"
            >
              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center font-[700] text-[var(--zinc-500)] group-hover:bg-emerald-100 group-hover:text-emerald-700 transition-colors">
                {service.provider[0]}
              </div>
              <div className="flex-1">
                <h3 className="text-[14px] font-[700] text-[var(--zinc-900)]">{service.provider}</h3>
                <div className="flex items-center gap-2 mt-0.5">
                  {service.verified && (
                    <span className="flex items-center gap-1 text-[10px] font-[700] text-[var(--emerald)] uppercase tracking-wide">
                      <ShieldCheck className="w-3 h-3" /> Verified Pro
                    </span>
                  )}
                  <span className="text-[10px] text-[var(--zinc-400)]">•</span>
                  <span className="flex items-center gap-1 text-[10px] font-[600] text-[var(--zinc-500)]">
                    <MapPin className="w-3 h-3" /> {service.distance}
                  </span>
                </div>
              </div>
              <ChevronLeft className="w-4 h-4 text-[var(--zinc-400)] rotate-180" />
            </div>

            <div className="mb-8">
              <h2 className="text-[15px] font-[800] text-[var(--zinc-900)] mb-2 tracking-tight">About this service</h2>
              <p className="text-[13px] text-[var(--zinc-600)] leading-relaxed">
                {service.description}
              </p>
            </div>

            <div className="block md:hidden mb-8">
              <h2 className="text-[15px] font-[800] text-[var(--zinc-900)] mb-3 tracking-tight">Location</h2>
              <LocationMap location={service.location} distance={service.distance} />
            </div>

            <div className="mb-6">
              <div className="flex justify-between items-end mb-4">
                <h2 className="text-[15px] font-[800] text-[var(--zinc-900)] tracking-tight">Recent Reviews</h2>
                <button onClick={onViewReviews} className="text-[12px] font-[600] text-[var(--emerald)]">See all</button>
              </div>
              
              <div className="flex overflow-x-auto gap-4 pb-4 -mx-5 px-5 md:mx-0 md:px-0 scrollbar-hide snap-x">
                {service.reviews.slice(0, 3).map((review) => (
                  <div key={review.id} className="w-[260px] flex-shrink-0 bg-[var(--card)] border border-[var(--border)] rounded-[16px] p-4 snap-start">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-[10px] font-[700]">
                          {review.user[0]}
                        </div>
                        <span className="text-[12px] font-[700] text-[var(--zinc-900)]">{review.user}</span>
                      </div>
                      <div className="flex items-center gap-0.5">
                        <Star className="w-3 h-3 fill-[var(--amber)] text-[var(--amber)]" />
                        <span className="text-[11px] font-[700] text-[var(--zinc-700)]">{review.rating}</span>
                      </div>
                    </div>
                    <p className="text-[12px] text-[var(--zinc-600)] leading-relaxed line-clamp-3">&quot;{review.comment}&quot;</p>
                    <p className="text-[10px] text-[var(--zinc-400)] mt-2 font-[500]">{review.date}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-5 bg-white/80 backdrop-blur-xl border-t border-[var(--border)] z-30 flex items-center justify-between shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
        <div>
          <p className="text-[11px] font-[600] text-[var(--zinc-500)] uppercase tracking-wide">Total Price</p>
          <p className="text-[20px] font-[900] text-[var(--zinc-900)]">R{service.price}</p>
        </div>
        <button 
          onClick={handleBook}
          className="bg-[var(--zinc-900)] text-white px-8 py-3.5 rounded-full font-[700] text-[14px] shadow-lg hover:bg-black transition-colors"
        >
          Book Now
        </button>
      </div>
    </div>
  );
}
