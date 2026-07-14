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
    <div className={`flex flex-col justify-center px-8 bg-[var(--bg)] relative overflow-hidden ${isModal ? 'h-[90vh] rounded-t-[24px]' : 'flex-1'}`}>
      {isModal && onClose && (
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-[var(--zinc-500)] hover:text-[var(--zinc-900)] transition-colors z-20 bg-white/80 backdrop-blur-sm rounded-full shadow-sm"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      <div className="absolute top-0 left-0 right-0 h-[40vh] bg-gradient-to-b from-[var(--emerald)]/10 to-transparent" />
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-[var(--emerald)]/5 rounded-full blur-3xl pointer-events-none" />
      
      {isCheckingLink ? (
        <div className="flex-1 flex flex-col justify-center items-center bg-[var(--bg)] z-10">
          <Loader2 className="w-8 h-8 animate-spin text-[var(--emerald)]" />
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative z-10 flex flex-col items-center w-full"
        >
          <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-[var(--border)] flex items-center justify-center mb-8">
            <ShieldCheck className="w-8 h-8 text-[var(--emerald)]" />
          </div>
          
          <h1 className="text-[24px] font-[800] text-[var(--zinc-900)] tracking-tight text-center mb-3">
            Premium Services.<br/>Zero Noise.
          </h1>
          <p className="text-[13px] text-[var(--zinc-500)] text-center mb-10 max-w-[280px] leading-relaxed">
            The verified B2B2C marketplace for top-tier local service execution.
          </p>

          <div className="w-full space-y-4">
            {!sent ? (
              <form onSubmit={handleMagicLink} className="relative flex flex-col gap-2">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="w-4 h-4 text-[var(--zinc-400)]" />
                  </div>
                  <input
                    type="email"
                    placeholder="Enter email for magic link"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white border border-[var(--border)] rounded-[12px] py-3.5 pl-11 pr-12 text-[13px] text-[var(--zinc-900)] focus:outline-none focus:ring-2 focus:ring-[var(--emerald)] focus:border-transparent transition-all shadow-sm placeholder-[var(--zinc-400)]"
                    required
                  />
                  <button 
                    type="submit"
                    disabled={isSending || !email}
                    className="absolute inset-y-1.5 right-1.5 w-8 h-8 bg-[var(--emerald)] hover:bg-emerald-600 rounded-[8px] flex items-center justify-center transition-colors disabled:opacity-50"
                  >
                    {isSending ? (
                      <Loader2 className="w-4 h-4 text-white animate-spin" />
                    ) : (
                      <ArrowRight className="w-4 h-4 text-white" />
                    )}
                  </button>
                </div>
                {errorMsg && (
                  <div className="bg-red-50 text-red-600 text-[11px] p-2 rounded-[8px] flex items-start gap-1.5 border border-red-100">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                    <p>{errorMsg}</p>
                  </div>
                )}
              </form>
            ) : (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full bg-emerald-50 border border-emerald-100 rounded-[12px] p-4 flex flex-col items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-6 h-6 text-[var(--emerald)]" />
                <p className="text-[12px] text-emerald-800 font-[500] text-center">
                  Magic link sent to<br/><span className="font-[700]">{email}</span>
                </p>
              </motion.div>
            )}

            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[var(--border)]"></div>
              </div>
              <div className="relative flex justify-center">
                <span className="bg-[var(--bg)] px-3 text-[11px] font-[600] text-[var(--zinc-400)] uppercase tracking-wider">Or</span>
              </div>
            </div>

            <button 
              onClick={login}
              className="w-full bg-white border border-[var(--border)] text-[var(--zinc-900)] font-[700] text-[13px] py-3.5 rounded-[12px] shadow-sm hover:bg-gray-50 transition-colors flex items-center justify-center gap-3 group"
            >
              <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" alt="Google" className="w-[16px] h-[16px] opacity-80 group-hover:opacity-100 transition-opacity" />
              Continue with Google
            </button>

            {!isModal && (
              <button 
                onClick={continueAsGuest}
                className="w-full bg-transparent text-[var(--zinc-500)] font-[600] text-[12px] py-3 mt-2 hover:text-[var(--zinc-900)] transition-colors"
              >
                Continue as Guest
              </button>
            )}
          </div>
        </motion.div>
      )}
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
