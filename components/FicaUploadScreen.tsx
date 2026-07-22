import React, { useState } from 'react';
import { useAuthStore } from '@/lib/store';
import { db, doc, updateDoc } from '@/lib/firebase';
import { motion } from 'framer-motion';
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Loader2, LogOut, Shield, Lock, Check } from 'lucide-react';

export default function FicaUploadScreen() {
  const { user, setFicaStatus, logout } = useAuthStore();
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
    <div className="flex-1 flex flex-col bg-slate-50 overflow-hidden min-h-[100vh] md:min-h-[80vh]">
      {/* Header */}
      <div className="px-6 md:px-10 py-6 border-b border-slate-100 bg-white flex-shrink-0">
        <div className="flex justify-between items-center max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shadow-sm">
              <Shield className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h1 className="text-[20px] md:text-[24px] font-[800] text-slate-900 tracking-tight m-0">Verification Portal</h1>
              <p className="text-[12px] text-slate-500 m-0">FICA Compliance & Identity Verification</p>
            </div>
          </div>
          <button 
            onClick={logout}
            className="text-[12px] font-[600] text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-4 py-2 rounded-xl transition-colors flex items-center gap-2 shadow-sm border border-rose-100/50"
          >
            <LogOut className="w-4 h-4" />
            Log Out
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-6 md:p-10">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Informational Panel */}
          <div className="md:col-span-5 flex flex-col gap-6">
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
              <h2 className="text-[16px] font-[800] text-slate-900 mb-4 flex items-center gap-2">
                Why Verify Your Account?
              </h2>
              
              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-50 border border-emerald-100 flex-shrink-0 flex items-center justify-center mt-0.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="text-[13px] font-[700] text-slate-800">Unlock Full Access</h3>
                    <p className="text-[12px] text-slate-500 leading-relaxed">Book premium verified service providers on our trusted secure network.</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-50 border border-emerald-100 flex-shrink-0 flex items-center justify-center mt-0.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="text-[13px] font-[700] text-slate-800">Higher Limits</h3>
                    <p className="text-[12px] text-slate-500 leading-relaxed">Transact and schedule with peace of mind without tier boundaries.</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-50 border border-emerald-100 flex-shrink-0 flex items-center justify-center mt-0.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="text-[13px] font-[700] text-slate-800">Trust & Security</h3>
                    <p className="text-[12px] text-slate-500 leading-relaxed">Ensure a safe trading space for all active stakeholders.</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-100 flex items-center gap-2.5 text-[11px] text-slate-400 font-[500]">
                <Lock className="w-4 h-4 text-slate-400" />
                <span>Protected by 256-bit Bank-grade encryption.</span>
              </div>
            </div>

            <div className="bg-slate-100/50 border border-slate-200/60 rounded-2xl p-5">
              <p className="text-[12px] leading-relaxed text-slate-600 m-0">
                <strong>Need Help?</strong> Document verification typically takes between 2 to 12 hours. Ensure your uploaded images are clear and fully readable to avoid review rejections.
              </p>
            </div>
          </div>

          {/* Right Column: Upload Form */}
          <div className="md:col-span-7 flex flex-col gap-6">
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-[700] uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200">
                    <AlertCircle className="w-3 h-3" />
                    FICA Required
                  </span>
                  <h2 className="text-[17px] font-[800] text-slate-900 mt-2">Submit Documentation</h2>
                </div>
                <div className="text-[12px] font-[700] text-slate-400">
                  {docsUploaded.id && docsUploaded.res ? '2/2 Ready' : docsUploaded.id || docsUploaded.res ? '1/2 Uploaded' : '0/2 Uploaded'}
                </div>
              </div>

              <div className="space-y-4">
                {/* ID Document Zone */}
                <div className="relative">
                  <input 
                    type="file" 
                    id="id-upload" 
                    className="hidden" 
                    onChange={() => handleUpload('id')} 
                    accept="image/*,application/pdf"
                  />
                  <label 
                    htmlFor="id-upload"
                    className={`block w-full p-5 rounded-2xl border-2 border-dashed transition-all cursor-pointer ${
                      docsUploaded.id 
                        ? 'bg-emerald-50/50 border-emerald-300' 
                        : 'bg-slate-50/50 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start md:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
                          docsUploaded.id ? 'bg-emerald-100' : 'bg-white border border-slate-100 shadow-sm'
                        }`}>
                          {docsUploaded.id ? (
                            <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                          ) : (
                            <FileText className="w-6 h-6 text-slate-500" />
                          )}
                        </div>
                        <div className="text-left">
                          <h3 className="text-[14px] font-[700] text-slate-800">Identity Document</h3>
                          <p className="text-[12px] text-slate-400 mt-0.5">National ID card, passport or driver&apos;s license</p>
                        </div>
                      </div>
                      <div className="flex-shrink-0">
                        {docsUploaded.id ? (
                          <span className="text-[12px] font-[700] text-emerald-700 bg-emerald-100/50 px-2.5 py-1 rounded-lg">Uploaded</span>
                        ) : (
                          <div className="flex items-center gap-1 text-[13px] font-[600] text-emerald-600">
                            <UploadCloud className="w-4 h-4" />
                            <span className="hidden sm:inline">Upload</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </label>
                </div>

                {/* Proof of Residence Zone */}
                <div className="relative">
                  <input 
                    type="file" 
                    id="res-upload" 
                    className="hidden" 
                    onChange={() => handleUpload('res')} 
                    accept="image/*,application/pdf"
                  />
                  <label 
                    htmlFor="res-upload"
                    className={`block w-full p-5 rounded-2xl border-2 border-dashed transition-all cursor-pointer ${
                      docsUploaded.res 
                        ? 'bg-emerald-50/50 border-emerald-300' 
                        : 'bg-slate-50/50 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start md:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
                          docsUploaded.res ? 'bg-emerald-100' : 'bg-white border border-slate-100 shadow-sm'
                        }`}>
                          {docsUploaded.res ? (
                            <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                          ) : (
                            <FileText className="w-6 h-6 text-slate-500" />
                          )}
                        </div>
                        <div className="text-left">
                          <h3 className="text-[14px] font-[700] text-slate-800">Proof of Residence</h3>
                          <p className="text-[12px] text-slate-400 mt-0.5">Utility bill, bank statement (under 3 months old)</p>
                        </div>
                      </div>
                      <div className="flex-shrink-0">
                        {docsUploaded.res ? (
                          <span className="text-[12px] font-[700] text-emerald-700 bg-emerald-100/50 px-2.5 py-1 rounded-lg">Uploaded</span>
                        ) : (
                          <div className="flex items-center gap-1 text-[13px] font-[600] text-emerald-600">
                            <UploadCloud className="w-4 h-4" />
                            <span className="hidden sm:inline">Upload</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100">
                <button 
                  onClick={handleSubmit}
                  disabled={!allUploaded || isSubmitting}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white border-none py-4 rounded-xl font-[700] text-[14px] disabled:opacity-40 disabled:bg-slate-200 disabled:text-slate-400 transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg active:scale-[0.98]"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Submitting details...</span>
                    </>
                  ) : (
                    <span>Submit for Compliance Review</span>
                  )}
                </button>
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </div>
  );
}

