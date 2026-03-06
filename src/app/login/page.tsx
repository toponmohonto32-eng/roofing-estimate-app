"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ShieldCheck, Mail, Key, ArrowRight, Loader2, Users, Lock } from 'lucide-react';
import { insforge } from '@/lib/insforgeClient';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { data, error: authError } = await insforge.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;
      if (!data || !data.user) throw new Error("Authentication failed");

      // Fetch user profile to check role
      const { data: profile, error: profileError } = await insforge.database
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .single();

      if (profileError) throw profileError;

      // Route based on role
      if (profile.role === 'master_admin') {
        router.push('/portal');
      } else if (profile.role === 'team_member') {
        router.push('/portal'); // Shared portal for now, role-based UI inside
      } else {
        router.push('/portal/customer'); // Dedicated customer view
      }
    } catch (err: unknown) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07080A] flex items-center justify-center p-4 selection:bg-blue-500/30">
      <div className="absolute top-0 left-0 w-full h-full bg-blue-600/5 blur-[120px] rounded-full pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-[#111318] border border-white/10 rounded-[2.5rem] p-10 shadow-2xl shadow-blue-500/10 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 blur-[60px]" />
        
        <div className="text-center mb-10 relative z-10">
          <img src="https://i.ibb.co.com/JjCXRQw9/snr-linkedin-icon-26-sc-original-blue-1.jpg" alt="Snewroof" className="w-16 h-16 rounded-2xl mx-auto mb-6 shadow-xl shadow-blue-500/20" />
          <h1 className="text-3xl font-black text-white tracking-tighter">Access Snewroof</h1>
          <p className="text-slate-500 text-sm mt-2 font-medium tracking-tight">Enter your credentials to enter the Command Center.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6 relative z-10">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 pl-12 text-white font-bold outline-none focus:ring-2 focus:ring-blue-600 transition-all placeholder:text-slate-700" 
                placeholder="email@snewroof.com" 
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Password</label>
            <div className="relative">
              <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 pl-12 text-white font-bold outline-none focus:ring-2 focus:ring-blue-600 transition-all placeholder:text-slate-700" 
                placeholder="••••••••" 
              />
            </div>
          </div>

          {error && <p className="text-red-500 text-xs font-bold text-center mt-2">{error}</p>}

          <div className="space-y-4">
            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black shadow-xl shadow-blue-500/20 hover:bg-blue-500 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" /> : <>Sign In <ArrowRight size={18} /></>}
            </button>
            
            <button 
              type="button"
              onClick={() => router.push('/portal')}
              className="w-full bg-white/5 border border-white/10 text-slate-400 py-4 rounded-2xl font-bold hover:bg-white/10 transition-all text-xs uppercase tracking-widest"
            >
              Skip Authentication (Local Dev)
            </button>
          </div>
        </form>

        <div className="mt-10 flex justify-center gap-8 text-[10px] font-black uppercase tracking-widest text-slate-600">
           <div className="flex items-center gap-2"><ShieldCheck size={12} /> Admin</div>
           <div className="flex items-center gap-2"><Users size={12} /> Team</div>
           <div className="flex items-center gap-2"><Lock size={12} /> Customer</div>
        </div>
      </motion.div>
    </div>
  );
}