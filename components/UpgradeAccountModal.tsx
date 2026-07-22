import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, LogIn, X } from 'lucide-react';
import { useAuthStore } from '@/lib/store';

export default function UpgradeAccountModal() {
  const { showUpgradeModal, setShowUpgradeModal, login } = useAuthStore();

  if (!showUpgradeModal) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={() => setShowUpgradeModal(false)}
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-sm bg-white rounded-[24px] shadow-2xl overflow-hidden z-10"
        >
          <div className="p-6">
            <button 
              onClick={() => setShowUpgradeModal(false)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-zinc-100 text-zinc-500 hover:bg-zinc-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4 mt-2">
              <ShieldAlert className="w-6 h-6" />
            </div>
            
            <h2 className="text-xl font-[800] text-zinc-900 mb-2">
              Full Account Required
            </h2>
            
            <p className="text-[14px] text-zinc-600 mb-6 leading-relaxed">
              To keep our marketplace secure, we require a verified account to make bookings and access premium features. Upgrading takes just a few seconds!
            </p>
            
            <button
              onClick={async () => {
                await login();
                setShowUpgradeModal(false);
              }}
              className="w-full bg-zinc-900 text-white rounded-full py-3.5 font-[700] flex items-center justify-center gap-2 hover:bg-zinc-800 transition-colors shadow-md"
            >
              <LogIn className="w-4 h-4" />
              Sign in with Google
            </button>
            
            <button
              onClick={() => setShowUpgradeModal(false)}
              className="w-full mt-3 text-[13px] font-[600] text-zinc-500 hover:text-zinc-700 py-2"
            >
              Maybe later
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
