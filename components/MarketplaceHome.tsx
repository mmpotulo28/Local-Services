import React, { useState, useEffect, useMemo } from 'react';
import { useAuthStore } from '@/lib/store';
import { db, collection, query, onSnapshot, doc, setDoc, deleteDoc } from '@/lib/firebase';
import ProviderProfile from './ProviderProfile';
import GeminiChatbot from './GeminiChatbot';
import { UserCircle, Hammer, Zap, Droplets, Sparkles, PaintRoller, Leaf, Wind, Truck, Search, MapPin, Star, ShieldCheck, Home, MessageSquare, Settings, LayoutGrid, Heart, Map as MapIcon } from 'lucide-react';
import { dummyServices, categories, Service } from '@/lib/data';
import ServiceDetailScreen from './ServiceDetailScreen';
import ReviewsScreen from './ReviewsScreen';
import ServiceProviderScreen from './ServiceProviderScreen';
import MapScreen from './MapScreen';
import MessagesScreen from './MessagesScreen';
import { motion, AnimatePresence } from 'framer-motion';

const iconMap: Record<string, React.ReactNode> = {
  Hammer: <Hammer className="w-5 h-5" />,
  Zap: <Zap className="w-5 h-5" />,
  Droplets: <Droplets className="w-5 h-5" />,
  Sparkles: <Sparkles className="w-5 h-5" />,
  PaintRoller: <PaintRoller className="w-5 h-5" />,
  Leaf: <Leaf className="w-5 h-5" />,
  Wind: <Wind className="w-5 h-5" />,
  Truck: <Truck className="w-5 h-5" />,
};

export default function MarketplaceHome({ isPending }: { isPending: boolean }) {
  const { user, logout, setShowAuthModal } = useAuthStore();
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [showReviews, setShowReviews] = useState<Service | null>(null);
  const [showProvider, setShowProvider] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    let unsubscribe = () => {};
    if (user) {
      const q = collection(db, 'users', user.uid, 'favorites');
      unsubscribe = onSnapshot(q, (snapshot) => {
        setFavorites(snapshot.docs.map(doc => doc.id));
      });
    } else {
      setTimeout(() => setFavorites([]), 0);
    }
    return () => unsubscribe();
  }, [user]);

  const handleProfileClick = () => {
    if (user) {
      if (window.confirm('Log out?')) {
        logout();
      }
    } else {
      setShowAuthModal(true);
    }
  };

  const toggleFavorite = async (e: React.MouseEvent, serviceId: string) => {
    e.stopPropagation();
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    const ref = doc(db, 'users', user.uid, 'favorites', serviceId);
    if (favorites.includes(serviceId)) {
      await deleteDoc(ref);
    } else {
      await setDoc(ref, { createdAt: new Date().toISOString() });
    }
  };

  const filteredServices = useMemo(() => {
    let list = dummyServices;
    if (activeTab === 'saved') {
      list = dummyServices.filter(s => favorites.includes(s.id));
    }
    
    return list.filter(s => {
      const matchesSearch = s.title.toLowerCase().includes(searchQuery.toLowerCase()) || s.provider.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory ? s.category === activeCategory : true;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, activeCategory, activeTab, favorites]);

  const renderContent = () => {
    if (showProvider) {
      return (
        <ServiceProviderScreen 
          providerName={showProvider} 
          onBack={() => setShowProvider(null)} 
          onServiceClick={(s) => {
            setSelectedService(s);
          }}
          onMessage={() => {
            setShowProvider(null);
            setSelectedService(null);
            setActiveTab('messages');
          }}
        />
      );
    }
    if (showReviews) {
      return <ReviewsScreen service={showReviews} onBack={() => setShowReviews(null)} />;
    }
    if (selectedService) {
      return (
        <ServiceDetailScreen 
          service={selectedService} 
          onBack={() => setSelectedService(null)} 
          onViewReviews={() => setShowReviews(selectedService)}
          onViewProvider={() => setShowProvider(selectedService.provider)}
          isFavorite={favorites.includes(selectedService.id)}
          onToggleFavorite={(e) => toggleFavorite(e, selectedService.id)}
        />
      );
    }

    if (activeTab === 'messages') {
      return (
        <MessagesScreen onBack={() => setActiveTab('home')} />
      );
    }

    if (activeTab === 'map') {
      return (
        <MapScreen 
          onServiceClick={(s) => setSelectedService(s)}
        />
      );
    }

    if (activeTab === 'settings') {
      return (
        <div className="flex-1 flex flex-col p-6 items-center justify-center bg-[var(--bg)]">
          <div className="w-20 h-20 bg-gray-200 rounded-full mb-4 flex items-center justify-center overflow-hidden">
            {user?.photoURL ? (
              <img src={user.photoURL} alt="" className="w-full h-full object-cover" />
            ) : (
              <UserCircle className="w-10 h-10 text-gray-400" />
            )}
          </div>
          <h2 className="text-xl font-[800] mb-2">{user?.displayName || 'Guest User'}</h2>
          <p className="text-sm text-gray-500 mb-8">{user?.email || 'Anonymous session'}</p>
          
          <button 
            onClick={() => {
              if (window.confirm('Log out?')) {
                logout();
              }
            }}
            className="px-8 py-3 bg-zinc-900 text-white rounded-full font-bold shadow-md w-full max-w-[200px]"
          >
            Sign Out
          </button>
        </div>
      );
    }

    return (
      <div className="flex-1 flex flex-col bg-[var(--bg)] overflow-hidden relative">
        <div className="px-5 md:px-10 pt-8 md:pt-10 pb-4 md:pb-6 bg-white flex justify-between items-center flex-shrink-0 z-20 sticky top-0 shadow-sm">
          <div>
            <h1 className="text-[22px] font-[800] m-0 tracking-tight text-[var(--zinc-900)]">
              {activeTab === 'saved' ? 'Saved' : 'Discover'}
            </h1>
            <p className="text-[12px] text-[var(--zinc-500)] mt-0.5">
              {activeTab === 'saved' ? 'Your favorite services' : 'Premium local services'}
            </p>
          </div>
          <div className="w-10 h-10 rounded-full relative cursor-pointer bg-gray-100 flex items-center justify-center overflow-hidden border border-gray-200 shadow-sm" onClick={handleProfileClick}>
            {user ? (
              <>
                {user.photoURL ? (
                  <img src={user.photoURL} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-[14px] font-[700] text-gray-500">{user.email?.[0].toUpperCase()}</span>
                )}
                {!isPending && (
                  <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-[var(--emerald)] rounded-full border-2 border-white" />
                )}
              </>
            ) : (
              <UserCircle className="w-7 h-7 text-gray-400" />
            )}
          </div>
        </div>

        {isPending && (
          <div className="bg-[#FFFBEB] border-b border-[#FDE68A] px-5 py-3 flex items-start gap-2 z-10">
            <div className="w-1.5 h-1.5 rounded-full bg-[var(--amber)] mt-1.5 flex-shrink-0" />
            <p className="text-[12px] text-[#92400E] leading-relaxed font-[600]">
              Documents Under Review. Your services will unlock on the public marketplace immediately upon verification.
            </p>
          </div>
        )}

        <div className="flex-1 overflow-y-auto pb-24">
          <div className="px-5 md:px-10 pt-2">
            <div className="bg-white border border-[var(--border)] rounded-[14px] px-4 py-3 text-[14px] text-[var(--zinc-500)] mb-6 shadow-sm flex items-center gap-3">
              <Search className="w-4 h-4 text-[var(--zinc-400)]" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for services..." 
                className="bg-transparent border-none outline-none w-full text-[var(--zinc-900)] placeholder:text-[var(--zinc-400)]"
              />
            </div>
            
            {activeTab !== 'saved' && (
              <div className="flex flex-nowrap md:flex-wrap overflow-x-auto md:overflow-x-visible gap-3 md:gap-4 mb-6 pb-2 -mx-5 md:mx-0 px-5 md:px-0 scrollbar-hide">
                <div 
                  className="flex flex-col items-center gap-2 flex-shrink-0 cursor-pointer"
                  onClick={() => setActiveCategory(null)}
                >
                  <div className={`w-14 h-14 bg-white border ${activeCategory === null ? 'border-[var(--emerald)] text-[var(--emerald)] bg-emerald-50/30' : 'border-[var(--border)] text-[var(--zinc-700)]'} shadow-sm rounded-full flex items-center justify-center transition-colors`}>
                    <LayoutGrid className="w-5 h-5" />
                  </div>
                  <span className={`text-[10px] font-[600] uppercase tracking-wide ${activeCategory === null ? 'text-[var(--emerald)]' : 'text-[var(--zinc-600)]'}`}>All</span>
                </div>
                {categories.map((cat, i) => (
                  <div 
                    key={i} 
                    className="flex flex-col items-center gap-2 flex-shrink-0 cursor-pointer"
                    onClick={() => setActiveCategory(cat.id)}
                  >
                    <div className={`w-14 h-14 bg-white border ${activeCategory === cat.id ? 'border-[var(--emerald)] text-[var(--emerald)] bg-emerald-50/30' : 'border-[var(--border)] text-[var(--zinc-700)] hover:border-gray-300'} shadow-sm rounded-full flex items-center justify-center transition-colors`}>
                      {iconMap[cat.icon]}
                    </div>
                    <span className={`text-[10px] font-[600] uppercase tracking-wide ${activeCategory === cat.id ? 'text-[var(--emerald)]' : 'text-[var(--zinc-600)]'}`}>{cat.label}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-between items-end mb-4">
              <h2 className="text-[16px] font-[700] text-[var(--zinc-900)]">
                {activeTab === 'saved' ? 'Saved Services' : (searchQuery || activeCategory) ? 'Search Results' : 'Recommended for you'}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredServices.length === 0 ? (
                <div className="text-center py-10 text-[var(--zinc-500)] text-[14px]">
                  No services found.
                </div>
              ) : (
                filteredServices.map(service => (
                  <div 
                    key={service.id}
                    className="bg-white border border-[var(--border)] rounded-[20px] overflow-hidden cursor-pointer shadow-sm hover:shadow-md transition-all group"
                    onClick={() => setSelectedService(service)}
                  >
                    <div className="h-[160px] relative overflow-hidden">
                      <img src={service.coverImage} alt={service.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute top-0 left-0 right-0 p-3 flex justify-between items-start bg-gradient-to-b from-black/40 to-transparent">
                        {service.verified ? (
                          <div className="bg-emerald-500/90 backdrop-blur-sm text-white px-2.5 py-1 rounded-full text-[10px] font-[700] uppercase tracking-wider shadow-sm flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3" /> Verified
                          </div>
                        ) : <div />}
                        <button 
                          onClick={(e) => toggleFavorite(e, service.id)}
                          className="w-8 h-8 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center text-[var(--zinc-900)] shadow-sm hover:scale-110 transition-transform"
                        >
                          <Heart className={`w-4 h-4 ${favorites.includes(service.id) ? 'fill-[var(--emerald)] text-[var(--emerald)]' : ''}`} />
                        </button>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="m-0 text-[16px] font-[700] text-[var(--zinc-900)] tracking-tight leading-snug">{service.title}</h3>
                        <div className="flex flex-col items-end">
                          <span className="text-[14px] font-[800] text-[var(--zinc-900)]">R{service.price}</span>
                          <span className="text-[9px] font-[600] text-[var(--zinc-400)] uppercase">Starting at</span>
                        </div>
                      </div>
                      <p className="m-0 text-[13px] text-[var(--zinc-500)] mb-3">{service.provider}</p>
                      
                      <div className="flex items-center justify-between border-t border-[var(--border)] pt-3 mt-2">
                        <div className="flex items-center gap-1.5 text-[12px] font-[600] text-[var(--zinc-600)]">
                          <Star className="w-3.5 h-3.5 fill-[var(--amber)] text-[var(--amber)]" />
                          <span>{service.rating}</span>
                          <span className="text-[var(--zinc-400)] font-[400]">({service.reviewsCount})</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] font-[500] text-[var(--zinc-500)]">
                          <MapPin className="w-3 h-3" />
                          {service.distance}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col bg-[var(--bg)] relative h-full">
      <AnimatePresence mode="wait">
        <motion.div
          key={showProvider ? 'provider' : selectedService ? 'detail' : showReviews ? 'reviews' : 'home'}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 flex flex-col"
        >
          {renderContent()}
        </motion.div>
      </AnimatePresence>

      {!selectedService && !showReviews && !showProvider && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-md border border-[var(--border)] shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-full px-6 py-3 flex items-center gap-7 z-30">
          <button 
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'home' ? 'text-[var(--zinc-900)]' : 'text-[var(--zinc-400)] hover:text-[var(--zinc-600)]'}`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[9px] font-[700] tracking-wide">Home</span>
          </button>
          <button 
            onClick={() => setActiveTab('map')}
            className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'map' ? 'text-[var(--zinc-900)]' : 'text-[var(--zinc-400)] hover:text-[var(--zinc-600)]'}`}
          >
            <MapIcon className="w-5 h-5" />
            <span className="text-[9px] font-[700] tracking-wide">Map</span>
          </button>
          <button 
            onClick={() => { setActiveTab('saved'); !user && setShowAuthModal(true); }}
            className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'saved' ? 'text-[var(--zinc-900)]' : 'text-[var(--zinc-400)] hover:text-[var(--zinc-600)]'}`}
          >
            <Heart className="w-5 h-5" />
            <span className="text-[9px] font-[700] tracking-wide">Saved</span>
          </button>
          <button 
            onClick={() => { setActiveTab('messages'); !user && setShowAuthModal(true); }}
            className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'messages' ? 'text-[var(--zinc-900)]' : 'text-[var(--zinc-400)] hover:text-[var(--zinc-600)]'}`}
          >
            <MessageSquare className="w-5 h-5" />
            <span className="text-[9px] font-[700] tracking-wide">Inbox</span>
          </button>
          <button 
            onClick={() => { setActiveTab('settings'); !user && setShowAuthModal(true); }}
            className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'settings' ? 'text-[var(--zinc-900)]' : 'text-[var(--zinc-400)] hover:text-[var(--zinc-600)]'}`}
          >
            <Settings className="w-5 h-5" />
            <span className="text-[9px] font-[700] tracking-wide">Profile</span>
          </button>
        </div>
      )}

      {!selectedService && !showReviews && !showProvider && <GeminiChatbot />}
    </div>
  );
}
