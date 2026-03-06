"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, Variants } from 'framer-motion';
import { ShieldCheck, Users, Lock, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setTimeout(() => setIsMounted(true), 0);
  }, []);

  if (!isMounted) return <div className="min-h-screen bg-[#07080A]" />;

  const fadeUp: Variants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
  };

  const staggerContainer: Variants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.15 } }
  };

  return (
    <div className="min-h-screen bg-[#07080A] text-slate-200 font-sans overflow-x-hidden selection:bg-blue-500/30">
      {/* Background Decor */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-blue-600/10 blur-[140px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/5 blur-[140px] rounded-full pointer-events-none" />

      {/* Navigation */}
      <nav className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex justify-between items-center">
        <motion.div 
          initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3 sm:gap-4"
        >
          <img 
            src="https://i.ibb.co.com/JjCXRQw9/snr-linkedin-icon-26-sc-original-blue-1.jpg" 
            alt="Snewroof Logo" 
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl object-cover shadow-2xl shadow-blue-500/20 ring-1 ring-white/10" 
          />
          <div className="text-xl sm:text-2xl font-black tracking-tighter text-white">
            Snewroof <span className="text-blue-500 font-light hidden sm:inline">Customer Portal</span>
          </div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-4"
        >
           <Link href="/portal">
             <motion.button 
               whileHover={{ scale: 1.05, boxShadow: "0 0 25px rgba(37, 99, 235, 0.4)" }}
               whileTap={{ scale: 0.95 }}
               className="bg-blue-600 text-white text-xs sm:text-sm font-black px-5 sm:px-8 py-2.5 sm:py-3 rounded-full transition-all flex items-center gap-2 shadow-lg shadow-blue-900/20"
             >
               <ShieldCheck size={16} /> Admin Login
             </motion.button>
           </Link>
        </motion.div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20 pb-16 sm:pb-24 flex flex-col items-center text-center">
        <motion.div variants={staggerContainer} initial="hidden" animate="show" className="max-w-4xl flex flex-col items-center">
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-500/5 border border-blue-500/10 text-blue-400 text-[10px] font-bold uppercase tracking-[0.2em] rounded-full mb-8">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" /> The Standard in Roofing Intelligence
          </motion.div>
          
          <motion.h1 variants={fadeUp} className="text-4xl sm:text-6xl md:text-8xl font-black tracking-tighter text-white leading-[1.1] mb-8">
            Secure Access to <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 drop-shadow-2xl">
              Snewroof Network
            </span>
          </motion.h1>
          
          <motion.p variants={fadeUp} className="text-base sm:text-lg md:text-xl text-slate-400 mb-10 max-w-2xl font-medium leading-relaxed px-4">
            A high-performance command center for Snewroof Management, Team Operations, and Customer Transparency. Build estimates, track progress, and monitor growth.
          </motion.p>
        </motion.div>
      </section>

      {/* Login Portals Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pb-24 sm:pb-32">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          
          {[
            {
              title: 'Master Portal',
              role: 'GEO Only',
              color: 'blue',
              icon: ShieldCheck,
              desc: 'Exclusive access for Master Admin (GEO). Full system control, integration management (GHL, Analytics), and deletion approvals.',
              delay: 0.2,
              special: true
            },
            {
              title: 'Team Login',
              role: 'Maria, Sam, Sal & Sales',
              color: 'blue',
              icon: Users,
              desc: 'Operational Dashboard. Create customers, generate estimates, and submit deletion requests for Master approval.',
              delay: 0.3,
              popular: true
            },
            {
              title: 'Customer Login',
              role: 'External Clients',
              color: 'blue',
              icon: Lock,
              desc: 'Secure Client Portal. View project estimates, track progress, and review signable PDF documents.',
              delay: 0.4
            }
          ].map((portal, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: portal.delay }}
              whileHover={{ y: -8, backgroundColor: "rgba(255, 255, 255, 0.08)" }}
              className={`bg-white/5 border border-white/10 rounded-[2.5rem] p-8 sm:p-10 flex flex-col justify-between group transition-all relative overflow-hidden ${portal.special ? 'ring-2 ring-blue-600/50 bg-blue-600/5' : ''}`}
            >
              {portal.popular && (
                <div className="absolute top-5 right-5 px-3 py-1 bg-blue-600 text-white text-[10px] font-black uppercase rounded-full tracking-widest">
                  Daily Ops
                </div>
              )}
              <div>
                <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-6 group-hover:scale-110 transition-transform`}>
                  <portal.icon size={32} />
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-white mb-2">{portal.title}</h3>
                <p className={`text-sm text-blue-400 font-bold mb-4 uppercase tracking-wider`}>{portal.role}</p>
                <p className="text-slate-400 leading-relaxed text-sm mb-8 sm:text-base">
                  {portal.desc}
                </p>
              </div>
              <Link href="/portal">
                <button className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all border ${
                  portal.special ? 'bg-blue-600 text-white border-blue-500 hover:bg-blue-500' :
                  portal.popular ? 'bg-white/10 text-white border-white/10 hover:bg-white/20' :
                  'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                }`}>
                  Open Portal <ArrowRight size={18} />
                </button>
              </Link>
            </motion.div>
          ))}

        </div>
      </section>

      {/* Footer / Trust Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pb-24 border-t border-white/5 pt-16">
         <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { label: 'Uptime', val: '99.9%' },
              { label: 'Security', val: 'AES-256' },
              { label: 'Support', val: '24/7' },
              { label: 'Syncing', val: 'Real-time' }
            ].map((stat, i) => (
              <div key={i}>
                <p className="text-3xl sm:text-4xl font-black text-white mb-1">{stat.val}</p>
                <p className="text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-widest">{stat.label}</p>
              </div>
            ))}
         </div>
      </section>
    </div>
  );
}