import React, { useState } from 'react';
import TransactionDashboard from './TransactionDashboard';
import { useAuthStore } from '@/lib/store';
import { db, collection, addDoc, serverTimestamp } from '@/lib/firebase';
import { Service } from '@/lib/data';
import { ChevronLeft } from 'lucide-react';

interface Props {
  service?: Service;
  onBack: () => void;
}

export default function ProviderProfile({ service, onBack }: Props) {
  const [useMaterial, setUseMaterial] = useState(true);
  const [useSubcontractor, setUseSubcontractor] = useState(false);
  const [showTransactionId, setShowTransactionId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const { user, accessToken, setShowAuthModal } = useAuthStore();

  const providerName = service?.provider || 'Dube Carpentry & Design';
  const serviceTitle = service?.title || 'Custom Wardrobe Fabrication';
  const basePrice = service?.price || 4500;
  
  // Dummy dependent pricing based on base price
  const materialPrice = Math.round(basePrice * 0.25);
  const subPrice = Math.round(basePrice * 0.15);

  const total = basePrice + (useMaterial ? materialPrice : 0) + (useSubcontractor ? subPrice : 0);

  const handleCheckout = async () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    setIsProcessing(true);
    try {
      const txRef = await addDoc(collection(db, 'transactions'), {
        userId: user.uid,
        provider: providerName,
        service: serviceTitle,
        amount: total,
        status: 'ACTIVE',
        useMaterial,
        useSubcontractor,
        createdAt: serverTimestamp()
      });

      await addDoc(collection(db, 'transactions', txRef.id, 'logs'), {
        text: 'Deposit Secured',
        createdAt: serverTimestamp(),
        type: 'status'
      });
      if (useMaterial) {
        await addDoc(collection(db, 'transactions', txRef.id, 'logs'), {
          text: 'Materials Dispatched (B2B Supplier)',
          createdAt: serverTimestamp(),
          type: 'status'
        });
      }

      if (accessToken) {
        await fetch('/api/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            accessToken,
            provider: providerName,
            service: serviceTitle,
            price: total,
            email: user.email
          })
        });
      }
      
      setShowTransactionId(txRef.id);
    } catch (e) {
      console.error(e);
    }
    setIsProcessing(false);
  };

  if (showTransactionId) {
    return <TransactionDashboard transactionId={showTransactionId} onBack={() => setShowTransactionId(null)} />;
  }

  return (
    <div className="absolute inset-0 z-50 bg-[var(--bg)] flex flex-col overflow-hidden animate-in slide-in-from-right-8 duration-300">
      <div className="px-4 pt-6 pb-3 border-b border-[var(--border)] bg-[var(--card)] flex-shrink-0 flex items-center gap-3">
        <button onClick={onBack} className="p-1 -ml-1 text-[var(--zinc-900)]">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div>
          <div className="text-[10px] font-[700] text-[var(--emerald)] mb-0.5 uppercase tracking-wide">SECURE ESCROW</div>
          <h1 className="text-[16px] font-[800] m-0 text-[var(--zinc-900)] truncate w-48">{serviceTitle}</h1>
        </div>
      </div>

      <div className="p-3 flex-1 flex flex-col gap-4 overflow-y-auto">
        <div className="bg-white border border-[var(--border)] rounded-[12px] p-4 shadow-sm">
          <div className="flex justify-between mb-4">
            <span className="text-[11px] font-[700] tracking-wide text-[var(--zinc-900)]">SERVICE GRAPH</span>
            <span className="text-[11px] text-[var(--zinc-500)]">B2B Dependency</span>
          </div>
          
          <div className="flex flex-col gap-4 relative">
            <style>{`
              .service-node { border: 1px solid var(--border); padding: 12px; border-radius: 12px; position: relative; background: var(--card); }
              .service-node::after { content: ''; position: absolute; bottom: -16px; left: 50%; width: 2px; height: 16px; background: var(--border); z-index: 0; }
              .service-node:last-child::after { display: none; }
            `}</style>
            
            <div className="service-node relative z-10 shadow-sm border-[var(--emerald)]/30 bg-emerald-50/30">
              <div className="text-[13px] font-[800] text-[var(--zinc-900)]">{providerName}</div>
              <div className="text-[11px] text-[var(--emerald)] mt-0.5 font-[600]">Core Service (R{basePrice})</div>
            </div>

            <div className="service-node relative z-10 flex justify-between items-center shadow-sm">
              <div className="flex-1">
                <div className="text-[12px] font-[700] text-[var(--zinc-900)]">Wholesale Supplier</div>
                <div className="text-[10px] text-[var(--zinc-500)] mt-0.5">Raw Materials (R{materialPrice})</div>
              </div>
              <button 
                onClick={() => setUseMaterial(!useMaterial)}
                className={`w-[40px] h-[22px] rounded-[20px] relative transition-colors ${useMaterial ? 'bg-[var(--emerald)]' : 'bg-gray-200'}`}
              >
                <div className={`w-[18px] h-[18px] bg-white rounded-full absolute top-[2px] transition-transform shadow-sm ${useMaterial ? 'right-[2px]' : 'left-[2px]'}`} />
              </button>
            </div>
            
            <div className="service-node relative z-10 flex justify-between items-center shadow-sm">
              <div className="flex-1">
                <div className="text-[12px] font-[700] text-[var(--zinc-900)]">Local Contractor</div>
                <div className="text-[10px] text-[var(--zinc-500)] mt-0.5">On-site Labor (R{subPrice})</div>
              </div>
              <button 
                onClick={() => setUseSubcontractor(!useSubcontractor)}
                className={`w-[40px] h-[22px] rounded-[20px] relative transition-colors ${useSubcontractor ? 'bg-[var(--emerald)]' : 'bg-gray-200'}`}
              >
                <div className={`w-[18px] h-[18px] bg-white rounded-full absolute top-[2px] transition-transform shadow-sm ${useSubcontractor ? 'right-[2px]' : 'left-[2px]'}`} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-5 bg-white border-t border-[var(--border)] shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-20">
        <div className="flex justify-between items-end mb-4">
          <span className="text-[12px] text-[var(--zinc-500)] font-[600] uppercase tracking-wide">Total Estimate</span>
          <span className="text-[24px] font-[900] text-[var(--zinc-900)] leading-none">R{total.toLocaleString()}</span>
        </div>
        <button 
          onClick={handleCheckout}
          disabled={isProcessing}
          className="w-full bg-[var(--zinc-900)] text-white border-none py-3.5 rounded-full font-[700] text-[14px] shadow-lg hover:bg-black transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
        >
          {isProcessing ? 'Processing...' : (!user ? 'Sign In to Book' : 'Secure Escrow Payment')}
        </button>
      </div>
    </div>
  );
}
