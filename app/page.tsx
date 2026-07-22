'use client';
import React, { useEffect } from 'react';
import MobileLayout from '@/components/MobileLayout';
import GatewayScreen from '@/components/GatewayScreen';
import FicaUploadScreen from '@/components/FicaUploadScreen';
import MarketplaceHome from '@/components/MarketplaceHome';
import UpgradeAccountModal from '@/components/UpgradeAccountModal';
import { useAuthStore } from '@/lib/store';
import { AnimatePresence } from 'framer-motion';

export default function Page() {
  const { user, ficaStatus, isGuest, showAuthModal, setShowAuthModal, initialize, showUpgradeModal } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <MobileLayout>
      {!user ? (
        <GatewayScreen />
      ) : user && !isGuest && ficaStatus === 'NOT_STARTED' ? (
        <FicaUploadScreen />
      ) : (
        <MarketplaceHome isPending={user && !isGuest ? ficaStatus === 'PENDING' : false} />
      )}

      {showAuthModal && (
        <GatewayScreen 
          isModal 
          onClose={() => setShowAuthModal(false)} 
        />
      )}
      
      <UpgradeAccountModal />
    </MobileLayout>
  );
}
