"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, X, CheckCircle, Mail, Key, ArrowRight } from 'lucide-react';
import { insforge } from '@/lib/insforgeClient';

export default function SecurityOnboarding({ userProfile }: { userProfile: { id: string; email?: string; full_name?: string; role?: string; login_count?: number; is_locked?: boolean } }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({ email: userProfile?.email || '', password: '' });

  // Only show if user is customer, login_count < 4, and NOT locked
  useEffect(() => {
    if (userProfile?.role === 'customer' && (userProfile?.login_count || 0) < 4 && !userProfile?.is_locked) {
      setIsOpen(true);
    }
  }, [userProfile]);

  const handleUpdate = async () => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (insforge.auth as any).updateUser({
        email: formData.email,
        password: formData.password
      });

      if (error) throw error;

      // Update profile name to notify admin
      await insforge.database.from('profiles').update({ full_name: userProfile.full_name }).eq('id', userProfile.id);
      
      setIsSuccess(true);
      setTimeout(() => setIsOpen(false), 2000);
    } catch (err: unknown) {
      alert((err as Error).message);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#07080A]/80 backdrop-blur-xl">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-[#111318] border border-white/10 rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl shadow-blue-500/10 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 blur-[60px]" />
            
            <button onClick={() => setIsOpen(false)} className="absolute top-6 right-6 text-slate-500 hover:text-white transition-colors">
               <X size={20} />
            </button>

            <div className="relative z-10 text-center">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-2xl mx-auto flex items-center justify-center mb-6 shadow-xl shadow-blue-500/20">
                 <ShieldAlert size={32} />
              </div>
              <h2 className="text-2xl font-black text-white mb-2">Secure Your Account</h2>
              <p className="text-slate-400 text-sm mb-8 leading-relaxed">
                As a new Snewroof customer, you can update your credentials during your first 4 sessions. No OTP required.
              </p>

              {isSuccess ? (
                <motion.div initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="flex flex-col items-center py-4">
                  <CheckCircle className="text-emerald-400 mb-2" size={48} />
                  <p className="text-emerald-400 font-bold">Security Updated!</p>
                </motion.div>
              ) : (
                <div className="space-y-4 text-left">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Update Email</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                      <input 
                        type="email" 
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 pl-12 text-white font-bold outline-none focus:ring-2 focus:ring-blue-600 transition-all" 
                        placeholder="new@email.com" 
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">New Password</label>
                    <div className="relative">
                      <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                      <input 
                        type="password" 
                        value={formData.password}
                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                        className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 pl-12 text-white font-bold outline-none focus:ring-2 focus:ring-blue-600 transition-all" 
                        placeholder="••••••••" 
                      />
                    </div>
                  </div>
                  <button 
                    onClick={handleUpdate}
                    className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black mt-4 shadow-xl shadow-blue-500/20 hover:bg-blue-500 transition-all flex items-center justify-center gap-2"
                  >
                    Confirm Changes <ArrowRight size={18} />
                  </button>
                </div>
              )}

              <p className="text-[10px] text-slate-500 mt-6 uppercase tracking-widest font-bold">
                 Admin Lock Status: <span className={userProfile?.is_locked ? 'text-red-500' : 'text-emerald-500'}>{userProfile?.is_locked ? 'LOCKED' : 'OPEN'}</span>
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}