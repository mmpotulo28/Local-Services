import React, { useState } from 'react';
import TransactionDashboard from './TransactionDashboard';
import { useAuthStore } from '@/lib/store';
import { db, collection, addDoc, serverTimestamp } from '@/lib/firebase';
import { Service } from '@/lib/data';
import { ChevronLeft, ShieldCheck, HelpCircle, Check, Loader2, Info, Lock, ArrowRight, Layers, Users, Box } from 'lucide-react';
import { motion } from 'framer-motion';

interface Props {
  service?: Service;
  onBack: () => void;
}

export default function ProviderProfile({ service, onBack }: Props) {
  const [useMaterial, setUseMaterial] = useState(true);
  const [useSubcontractor, setUseSubcontractor] = useState(false);
  const [showTransactionId, setShowTransactionId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const { user, accessToken, setShowUpgradeModal, isGuest } = useAuthStore();

  const providerName = service?.provider || 'Dube Carpentry & Design';
  const serviceTitle = service?.title || 'Custom Wardrobe Fabrication';
  const basePrice = service?.price || 4500;
  
  // Dummy dependent pricing based on base price
  const materialPrice = Math.round(basePrice * 0.25);
  const subPrice = Math.round(basePrice * 0.15);

  const total = basePrice + (useMaterial ? materialPrice : 0) + (useSubcontractor ? subPrice : 0);

  const handleCheckout = async () => {
    if (!user || isGuest) {
      setShowUpgradeModal(true);
      return;
    }
    setIsProcessing(true);
    try {
      const txRef = await addDoc(collection(db, 'transactions'), {
        userId: user.uid,
        clientId: user.uid, // Explicitly match security rules expectations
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
      console.error('Checkout failed:', e);
    }
    setIsProcessing(false);
  };

  if (showTransactionId) {
    return <TransactionDashboard transactionId={showTransactionId} onBack={() => setShowTransactionId(null)} />;
  }

  return (
    <div className="absolute inset-0 z-50 bg-slate-50 flex flex-col overflow-hidden animate-in slide-in-from-right-8 duration-300">
      {/* Premium Header */}
      <div className="px-6 md:px-10 py-5 border-b border-slate-100 bg-white flex-shrink-0">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={onBack} 
              className="p-2 -ml-2 text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 rounded-xl transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-[700] text-emerald-600 bg-emerald-50 border border-emerald-100/50 px-2.5 py-1 rounded-md uppercase tracking-wider mb-1">
                <ShieldCheck className="w-3.5 h-3.5" /> SECURE ESCROW PROTECTION
              </span>
              <h1 className="text-[18px] md:text-[22px] font-[800] m-0 text-slate-900 tracking-tight truncate max-w-xs md:max-w-xl">
                Configure Escrow &amp; Book
              </h1>
            </div>
          </div>
          
          <div className="hidden sm:flex items-center gap-2 text-[12px] text-slate-500 bg-slate-100/60 px-3.5 py-1.5 rounded-xl border border-slate-200/40">
            <Lock className="w-3.5 h-3.5 text-slate-400" />
            <span>Encrypted Checkout</span>
          </div>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="flex-1 overflow-y-auto p-6 md:p-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Panel: Configuration and Service Graph */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            
            {/* Main Service Card */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
              <span className="text-[11px] font-[700] text-slate-400 uppercase tracking-wider">Service Selected</span>
              <h2 className="text-[20px] font-[800] text-slate-900 mt-1 mb-2">{serviceTitle}</h2>
              <p className="text-[13px] text-slate-500 leading-relaxed mb-4">
                Provided by <span className="font-[600] text-slate-800">{providerName}</span>. Highly recommended specialist in your localized workspace node.
              </p>
              
              <div className="flex items-center gap-2 text-[12px] text-emerald-600 font-[600] bg-emerald-50/50 border border-emerald-100/30 px-3 py-2 rounded-xl">
                <Info className="w-4 h-4 flex-shrink-0" />
                <span>Escrow holds funds securely and releases them only after successful milestone reviews.</span>
              </div>
            </div>

            {/* Service Graph / Dependencies Panel */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-[15px] font-[800] text-slate-900 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-emerald-600" />
                    Service Dependency Graph
                  </h3>
                  <p className="text-[12px] text-slate-400 m-0">Toggle supply chain layers and labor dependencies</p>
                </div>
                <span className="text-[11px] text-slate-400 font-[500] uppercase tracking-wider bg-slate-50 px-2.5 py-1 rounded-md border border-slate-100">B2B Integration</span>
              </div>

              {/* Graphical nodes */}
              <div className="flex flex-col gap-4 relative">
                
                {/* Node 1: Core */}
                <div className="relative z-10 p-4 rounded-2xl border border-emerald-100 bg-emerald-50/20 shadow-sm flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700 flex-shrink-0">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-[14px] font-[700] text-slate-800">{providerName}</h4>
                      <p className="text-[12px] text-slate-500 m-0">Core service fee &amp; baseline operations</p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="text-[14px] font-[800] text-slate-900">R{basePrice.toLocaleString()}</span>
                  </div>
                </div>

                {/* Node 2: Raw Materials */}
                <div className={`relative z-10 p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-4 ${
                  useMaterial ? 'border-slate-200 bg-white shadow-sm' : 'border-slate-100 bg-slate-50/50 opacity-60'
                }`}>
                  <div className="flex items-center gap-3.5">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${useMaterial ? 'bg-slate-100 text-slate-700' : 'bg-slate-200 text-slate-400'}`}>
                      <Box className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className={`text-[14px] font-[700] ${useMaterial ? 'text-slate-800' : 'text-slate-400'}`}>Wholesale Supplier</h4>
                      <p className="text-[12px] text-slate-400 m-0">Raw materials &amp; logistics processing (B2B)</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-[14px] font-[800] text-slate-900">R{materialPrice.toLocaleString()}</span>
                    <button 
                      onClick={() => setUseMaterial(!useMaterial)}
                      className={`w-[44px] h-[24px] rounded-full relative transition-colors ${useMaterial ? 'bg-emerald-600' : 'bg-slate-200'}`}
                    >
                      <span className={`w-[18px] h-[18px] bg-white rounded-full absolute top-[3px] transition-transform shadow-md ${useMaterial ? 'right-[3px]' : 'left-[3px]'}`} />
                    </button>
                  </div>
                </div>

                {/* Node 3: Labor */}
                <div className={`relative z-10 p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-4 ${
                  useSubcontractor ? 'border-slate-200 bg-white shadow-sm' : 'border-slate-100 bg-slate-50/50 opacity-60'
                }`}>
                  <div className="flex items-center gap-3.5">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${useSubcontractor ? 'bg-slate-100 text-slate-700' : 'bg-slate-200 text-slate-400'}`}>
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className={`text-[14px] font-[700] ${useSubcontractor ? 'text-slate-800' : 'text-slate-400'}`}>Local Labor Force</h4>
                      <p className="text-[12px] text-slate-400 m-0">Subcontracted assistant labor &amp; on-site speedup</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-[14px] font-[800] text-slate-900">R{subPrice.toLocaleString()}</span>
                    <button 
                      onClick={() => setUseSubcontractor(!useSubcontractor)}
                      className={`w-[44px] h-[24px] rounded-full relative transition-colors ${useSubcontractor ? 'bg-emerald-600' : 'bg-slate-200'}`}
                    >
                      <span className={`w-[18px] h-[18px] bg-white rounded-full absolute top-[3px] transition-transform shadow-md ${useSubcontractor ? 'right-[3px]' : 'left-[3px]'}`} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Sticky Escrow Checkout Card */}
          <div className="lg:col-span-5 flex flex-col gap-6 lg:sticky lg:top-0">
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-md relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 to-teal-400" />
              
              <h3 className="text-[16px] font-[800] text-slate-900 mb-4 flex items-center gap-2">
                Booking Summary
              </h3>

              <div className="space-y-3 pb-5 border-b border-slate-100">
                <div className="flex justify-between items-center text-[13px]">
                  <span className="text-slate-500">Core Service Baseline</span>
                  <span className="font-[600] text-slate-800">R{basePrice.toLocaleString()}</span>
                </div>
                {useMaterial && (
                  <div className="flex justify-between items-center text-[13px]">
                    <span className="text-slate-500">B2B Raw Materials</span>
                    <span className="font-[600] text-slate-800">R{materialPrice.toLocaleString()}</span>
                  </div>
                )}
                {useSubcontractor && (
                  <div className="flex justify-between items-center text-[13px]">
                    <span className="text-slate-500">On-site Assistant Labor</span>
                    <span className="font-[600] text-slate-800">R{subPrice.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-[13px]">
                  <span className="text-slate-500">Platform Transaction Fee</span>
                  <span className="font-[700] text-emerald-600">FREE</span>
                </div>
              </div>

              {/* Total Estimate */}
              <div className="flex justify-between items-end my-5">
                <div>
                  <span className="text-[11px] text-slate-400 font-[700] uppercase tracking-wider">Total Escrow Amount</span>
                  <p className="text-[12px] text-emerald-600 font-[500] m-0">Milestone Guarded</p>
                </div>
                <div className="text-right">
                  <span className="text-[28px] font-[900] text-slate-900 leading-none">R{total.toLocaleString()}</span>
                </div>
              </div>

              <div className="space-y-4">
                <button 
                  onClick={handleCheckout}
                  disabled={isProcessing}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white border-none py-4 rounded-xl font-[700] text-[14px] disabled:opacity-40 disabled:bg-slate-200 disabled:text-slate-400 transition-all flex items-center justify-center gap-2.5 shadow-md hover:shadow-lg active:scale-[0.98]"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Securing Deposit...</span>
                    </>
                  ) : (
                    <>
                      <span>{(!user || isGuest) ? 'Sign In to Book' : 'Secure Escrow Payment'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
                
                <p className="text-[11px] text-slate-400 leading-relaxed text-center m-0">
                  By executing escrow deposit, you authorize funds placement under TrustGate Compliance Guard. Release is subject to your explicit progress sign-off.
                </p>
              </div>

              {/* Safety Badges */}
              <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2 text-[11px] text-slate-500 font-[500]">
                  <Lock className="w-4 h-4 text-emerald-600" />
                  <span>End-to-End SSL</span>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-slate-500 font-[500]">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Refund Guarantee</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-100/60 border border-slate-200/50 rounded-2xl p-5">
              <h4 className="text-[12px] font-[700] text-slate-800 mb-1 flex items-center gap-1.5">
                How Escrow Works
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed m-0">
                1. Your payment is safely held in escrow.<br/>
                2. Provider starts work and posts progress milestones.<br/>
                3. You approve the milestones to release funds proportionally.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
