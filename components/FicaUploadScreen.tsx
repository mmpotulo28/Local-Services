import React, { useState } from 'react';
import { useAuthStore } from '@/lib/store';
import { db, doc, updateDoc } from '@/lib/firebase';
import { motion } from 'framer-motion';
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export default function FicaUploadScreen() {
  const { user, setFicaStatus } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [docsUploaded, setDocsUploaded] = useState({ id: false, res: false });

  const handleUpload = (type: 'id' | 'res') => {
    // Simulate upload delay
    setTimeout(() => {
      setDocsUploaded(prev => ({ ...prev, [type]: true }));
    }, 500);
  };

  const handleSubmit = async () => {
    if (!user || (!docsUploaded.id || !docsUploaded.res)) return;
    setIsSubmitting(true);
    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, { ficaStatus: 'PENDING' });
      setFicaStatus('PENDING');
    } catch (e) {
      console.error(e);
    }
    setIsSubmitting(false);
  };

  const allUploaded = docsUploaded.id && docsUploaded.res;

  return (
    <div className="flex-1 flex flex-col bg-[var(--bg)] overflow-hidden">
      <div className="px-5 pt-8 pb-4 border-b border-[var(--border)] bg-white flex-shrink-0">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
            <ShieldIcon className="w-4 h-4 text-emerald-600" />
          </div>
          <h1 className="text-[20px] font-[800] text-[var(--zinc-900)] tracking-tight m-0">Verification</h1>
        </div>
        <p className="text-[13px] text-[var(--zinc-500)] mt-1 pl-11">FICA Compliance Pipeline</p>
      </div>

      <div className="p-5 flex-1 overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="border border-[var(--border)] bg-white rounded-[16px] p-5 shadow-sm mb-5"
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-[700] uppercase tracking-wider bg-amber-50 text-amber-600 mb-3 border border-amber-200">
                <AlertCircle className="w-3 h-3" />
                Action Required
              </div>
              <h2 className="text-[15px] font-[700] text-[var(--zinc-900)]">Required Documents</h2>
            </div>
          </div>
          
          <div className="flex flex-col gap-3">
            <button 
              onClick={() => handleUpload('id')}
              className={`w-full p-4 rounded-[12px] border transition-all flex items-center justify-between group ${
                docsUploaded.id 
                  ? 'bg-emerald-50 border-emerald-200' 
                  : 'bg-zinc-50 border-[var(--border)] hover:border-zinc-300 hover:bg-zinc-100'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-[10px] flex items-center justify-center ${
                  docsUploaded.id ? 'bg-emerald-100' : 'bg-white border border-[var(--border)] shadow-sm'
                }`}>
                  {docsUploaded.id ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <FileText className="w-5 h-5 text-[var(--zinc-500)]" />
                  )}
                </div>
                <div className="text-left">
                  <div className="text-[13px] font-[600] text-[var(--zinc-900)]">Identity Document</div>
                  <div className="text-[11px] text-[var(--zinc-500)]">ID, Passport, or License</div>
                </div>
              </div>
              {!docsUploaded.id && <UploadCloud className="w-4 h-4 text-[var(--zinc-400)] group-hover:text-[var(--zinc-600)] transition-colors" />}
            </button>

            <button 
              onClick={() => handleUpload('res')}
              className={`w-full p-4 rounded-[12px] border transition-all flex items-center justify-between group ${
                docsUploaded.res 
                  ? 'bg-emerald-50 border-emerald-200' 
                  : 'bg-zinc-50 border-[var(--border)] hover:border-zinc-300 hover:bg-zinc-100'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-[10px] flex items-center justify-center ${
                  docsUploaded.res ? 'bg-emerald-100' : 'bg-white border border-[var(--border)] shadow-sm'
                }`}>
                  {docsUploaded.res ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <FileText className="w-5 h-5 text-[var(--zinc-500)]" />
                  )}
                </div>
                <div className="text-left">
                  <div className="text-[13px] font-[600] text-[var(--zinc-900)]">Proof of Residence</div>
                  <div className="text-[11px] text-[var(--zinc-500)]">Utility bill (under 3 months)</div>
                </div>
              </div>
              {!docsUploaded.res && <UploadCloud className="w-4 h-4 text-[var(--zinc-400)] group-hover:text-[var(--zinc-600)] transition-colors" />}
            </button>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="p-4 bg-blue-50/50 rounded-[12px] border border-blue-100"
        >
          <p className="text-[12px] leading-relaxed text-blue-800 m-0">
            <strong>Security Notice:</strong> Your documents are encrypted end-to-end and only used for identity verification. Services will unlock immediately upon successful review.
          </p>
        </motion.div>
      </div>

      <div className="p-5 border-t border-[var(--border)] bg-white flex-shrink-0 pb-8">
        <button 
          onClick={handleSubmit}
          disabled={!allUploaded || isSubmitting}
          className="w-full bg-[var(--zinc-900)] text-white border-none py-4 rounded-[14px] font-[700] text-[14px] disabled:opacity-50 disabled:bg-[var(--zinc-300)] transition-all flex items-center justify-center shadow-md hover:shadow-lg active:scale-[0.98]"
        >
          {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Submit for Review'}
        </button>
      </div>
    </div>
  );
}

function ShieldIcon(props: any) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}
