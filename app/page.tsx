'use client';
import React, { useEffect } from 'react';
import MobileLayout from '@/components/MobileLayout';
import GatewayScreen from '@/components/GatewayScreen';
import FicaUploadScreen from '@/components/FicaUploadScreen';
import MarketplaceHome from '@/components/MarketplaceHome';
import { useAuthStore } from '@/lib/store';
import { AnimatePresence } from 'framer-motion';

export default function Page() {
  const { user, ficaStatus, isGuest, showAuthModal, setShowAuthModal, initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <MobileLayout>
      {!user && !isGuest ? (
        <GatewayScreen />
      ) : user && ficaStatus === 'NOT_STARTED' ? (
        <FicaUploadScreen />
      ) : (
        <MarketplaceHome isPending={user ? ficaStatus === 'PENDING' : false} />
      )}

      {showAuthModal && (
        <GatewayScreen 
          isModal 
          onClose={() => setShowAuthModal(false)} 
        />
      )}
    </MobileLayout>
  );
}
