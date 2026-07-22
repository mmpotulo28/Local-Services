import React, { useState, useEffect } from 'react';
import { useAuthStore } from '@/lib/store';
import { ShieldCheck, Mail, ArrowRight, Loader2, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  isModal?: boolean;
  onClose?: () => void;
}

export default function GatewayScreen({ isModal, onClose }: Props) {
  const { login, sendMagicLink, checkMagicLink, continueAsGuest } = useAuthStore();
  const [email, setEmail] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [isCheckingLink, setIsCheckingLink] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    checkMagicLink().finally(() => setIsCheckingLink(false));
  }, [checkMagicLink]);

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsSending(true);
    setErrorMsg('');
    try {
      await sendMagicLink(email);
      setSent(true);
    } catch (error: any) {
      console.error(error);
      if (error.code === 'auth/operation-not-allowed') {
        setErrorMsg('Email Link auth is not enabled in Firebase. Please use Google Sign In.');
      } else {
        setErrorMsg('Failed to send magic link. Please try again.');
      }
    }
    setIsSending(false);
  };

  const content = (
    <div className={`flex flex-col md:grid md:grid-cols-12 min-h-screen md:min-h-[85vh] bg-[var(--bg)] relative overflow-hidden ${isModal ? 'h-[90vh] rounded-t-[24px] md:grid-cols-1' : 'flex-1'}`}>
      {isModal && onClose && (
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-[var(--zinc-500)] hover:text-[var(--zinc-900)] transition-colors z-[60] bg-white/80 backdrop-blur-sm rounded-full shadow-sm"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      {/* Brand Panel - Only shown on Desktop when not modal */}
      {!isModal && (
        <div className="hidden md:flex md:col-span-6 lg:col-span-7 bg-slate-950 text-white flex-col justify-between p-12 relative overflow-hidden">
          {/* Ambient light effects */}
          <div className="absolute top-[-20%] left-[-10%] w-[80%] h-[60%] bg-emerald-500/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-20%] right-[-10%] w-[80%] h-[60%] bg-blue-500/10 rounded-full blur-[120px]" />

          {/* Logo / Title */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center backdrop-blur-md">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
            </div>
            <span className="text-[18px] font-[800] tracking-tight bg-gradient-to-r from-emerald-400 to-teal-200 bg-clip-text text-transparent">TrustGate</span>
          </div>

          {/* Core pitch */}
          <div className="relative z-10 my-auto py-12 max-w-lg">
            <h1 className="text-[36px] lg:text-[44px] font-[900] tracking-tight leading-[1.1] mb-6 text-white">
              Premium Services.<br />
              <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 bg-clip-text text-transparent">Verified Compliance.</span>
            </h1>
            <p className="text-[15px] text-slate-400 leading-relaxed mb-8">
              Welcome to the ultimate verified marketplace. Our strict compliance pipeline ensures high-caliber local service execution with zero noise.
            </p>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <span className="text-[13px] text-slate-300 font-[500]">End-to-End Encrypted Verification</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <span className="text-[13px] text-slate-300 font-[500]">Top-tier Curated Local Specialists</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <span className="text-[13px] text-slate-300 font-[500]">Direct Real-Time Compliance Flow</span>
              </div>
            </div>
          </div>

          {/* Footer stats */}
          <div className="relative z-10 border-t border-slate-900 pt-6 flex items-center justify-between text-[11px] text-slate-500">
            <span>Powered by Secure Auth Framework</span>
            <span>© {new Date().getFullYear()} TrustGate Inc.</span>
          </div>
        </div>
      )}

      {/* Login Card Panel */}
      <div className={`flex flex-col justify-center px-6 md:px-12 py-10 bg-white relative ${isModal ? 'w-full' : 'col-span-12 md:col-span-6 lg:col-span-5'}`}>
        <div className="absolute top-0 left-0 right-0 h-[40vh] bg-gradient-to-b from-[var(--emerald)]/5 to-transparent pointer-events-none md:hidden" />
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-[var(--emerald)]/5 rounded-full blur-3xl pointer-events-none" />

        {isCheckingLink ? (
          <div className="flex-1 flex flex-col justify-center items-center z-10 min-h-[300px]">
            <Loader2 className="w-8 h-8 animate-spin text-[var(--emerald)]" />
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="relative z-10 flex flex-col items-stretch w-full max-w-sm mx-auto"
          >
            {/* Header for Mobile/Modal or general */}
            <div className="flex flex-col items-center text-center mb-8 md:items-start md:text-left">
              <div className="w-14 h-14 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center justify-center mb-5 shadow-sm">
                <ShieldCheck className="w-7 h-7 text-emerald-600" />
              </div>
              <h2 className="text-[24px] font-[800] text-slate-900 tracking-tight leading-tight">
                {isModal ? 'Unlock Services' : 'Sign in to TrustGate'}
              </h2>
              <p className="text-[13px] text-slate-500 mt-2 leading-relaxed">
                {isModal ? 'Authenticate your account to view custom compliance details.' : 'The secure gateway to top-tier verified provider execution.'}
              </p>
            </div>

            <div className="space-y-4">
              {!sent ? (
                <form onSubmit={handleMagicLink} className="relative flex flex-col gap-2">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Mail className="w-4 h-4 text-slate-400" />
                    </div>
                    <input
                      type="email"
                      placeholder="Enter email for magic link"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl py-3.5 pl-11 pr-12 text-[13px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--emerald)] focus:border-transparent transition-all shadow-sm placeholder-slate-400"
                      required
                    />
                    <button 
                      type="submit"
                      disabled={isSending || !email}
                      className="absolute inset-y-1.5 right-1.5 w-8 h-8 bg-emerald-600 hover:bg-emerald-700 rounded-lg flex items-center justify-center transition-colors disabled:opacity-50"
                    >
                      {isSending ? (
                        <Loader2 className="w-4 h-4 text-white animate-spin" />
                      ) : (
                        <ArrowRight className="w-4 h-4 text-white" />
                      )}
                    </button>
                  </div>
                  {errorMsg && (
                    <div className="bg-rose-50 text-rose-600 text-[11px] p-2.5 rounded-lg flex items-start gap-1.5 border border-rose-100">
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                      <p>{errorMsg}</p>
                    </div>
                  )}
                </form>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-4 flex flex-col items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                  <p className="text-[12px] text-emerald-800 font-[500] text-center">
                    Magic link sent to<br/><span className="font-[700]">{email}</span>
                  </p>
                </motion.div>
              )}

              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-100"></div>
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-white px-3 text-[11px] font-[600] text-slate-400 uppercase tracking-wider">Or continue with</span>
                </div>
              </div>

              <button 
                onClick={login}
                className="w-full bg-white border border-slate-200 text-slate-700 font-[700] text-[13px] py-3.5 rounded-xl shadow-sm hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center justify-center gap-3 group"
              >
                <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" alt="Google" className="w-[18px] h-[18px] opacity-80 group-hover:opacity-100 transition-opacity" />
                Google Account
              </button>

              {!isModal && (
                <button 
                  onClick={continueAsGuest}
                  className="w-full bg-slate-50 border border-slate-100 text-slate-600 hover:text-slate-900 font-[600] text-[12px] py-3 rounded-xl hover:bg-slate-100 transition-all"
                >
                  Explore as Guest
                </button>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );

  if (isModal) {
    return (
      <AnimatePresence>
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex flex-col justify-end"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="w-full max-w-md mx-auto"
          >
            {content}
          </motion.div>
        </motion.div>
      </AnimatePresence>
    );
  }

  return content;
}
