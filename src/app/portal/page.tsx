"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Users, MapPin, ChevronRight, Settings, Zap, BarChart2, Layout, ChevronLeft, Lock, Unlock, Loader2, Clock, PlusCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { insforge } from '@/lib/insforgeClient';

export default function Dashboard() {
  const [users, setUsers] = useState<Array<{id: string; full_name: string; role: string; is_locked: boolean}>>([]);
  const [estimates, setEstimates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [{ data: userData, error: userError }, { data: estimateData, error: estError }] = await Promise.all([
        insforge.database.from('profiles').select('*').order('created_at', { ascending: false }),
        insforge.database.from('estimates').select('*').order('created_at', { ascending: false })
      ]);
      
      if (userError) throw userError;
      if (estError) throw estError;
      
      setUsers(userData || []);
      setEstimates(estimateData || []);
    } catch (err: unknown) {
      console.error('Error fetching data:', (err as Error).message || err);
    } finally {
      setLoading(false);
    }
  };

  const toggleLock = async (userId: string, currentStatus: boolean) => {
    setToggling(userId);
    try {
      const { error } = await insforge.database
        .from('profiles')
        .update({ is_locked: !currentStatus })
        .eq('id', userId);

      if (error) throw error;
      
      // Update local state
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_locked: !currentStatus } : u));
    } catch (err: unknown) {
      alert(`Failed to update: ${(err as Error).message}`);
    } finally {
      setToggling(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFDFF] text-slate-900 font-sans">
      {/* Navigation */}
      <nav className="max-w-7xl mx-auto px-6 py-6 flex justify-between items-center border-b border-slate-100 mb-8 bg-white/50 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-10">
          <div className="text-2xl font-black tracking-tighter text-blue-600 flex items-center gap-3">
            <img src="https://i.ibb.co.com/JjCXRQw9/snr-linkedin-icon-26-sc-original-blue-1.jpg" alt="Snewroof" className="w-10 h-10 rounded-lg object-cover" />
            Snewroof <span className="text-slate-900 font-light">Portal</span>
          </div>
          <div className="hidden lg:flex gap-8 text-sm font-bold text-slate-500">
            <Link href="#" className="text-blue-600">Command Center</Link>
            <Link href="#" className="hover:text-blue-600 transition-colors">Estimates</Link>
            <Link href="#" className="hover:text-blue-600 transition-colors">Team</Link>
            <Link href="#" className="hover:text-blue-600 transition-colors">Integrations</Link>
          </div>
        </div>
        <div className="flex items-center gap-4">
           <Link href="/" className="hidden sm:flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400 hover:text-blue-600 transition-colors mr-4 group">
              <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Website
           </Link>
           <div className="flex items-center gap-2 mr-4 bg-slate-50 px-3 py-2 rounded-xl border border-slate-100">
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-lg shadow-blue-100">S</div>
              <span className="text-xs font-black uppercase tracking-widest text-slate-900 hidden md:block">Snewroof Admin</span>
           </div>
           <Link href="/estimate/new">
             <motion.button 
               whileHover={{ scale: 1.05 }} 
               className="bg-slate-900 text-white text-xs font-bold px-6 py-3 rounded-xl shadow-lg shadow-slate-200"
             >
               New Estimate
             </motion.button>
           </Link>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 pb-24">
        
        {/* Snewroof Command Center Header */}
        <div className="flex items-center gap-4 mb-12">
          <div className="p-4 bg-blue-600 text-white rounded-[1.5rem] shadow-xl shadow-blue-100">
            <Settings size={28} />
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Snewroof Command Center</h2>
            <p className="text-slate-400 font-medium tracking-tight">Manage users, lock portals, and monitor project performance.</p>
          </div>
        </div>

        {/* User Management Section (New Feature) */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 bg-white rounded-[3rem] p-10 border border-slate-100 shadow-xl shadow-blue-50/50"
        >
          <div className="flex justify-between items-center mb-8">
             <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                <Users className="text-blue-600" size={24} /> User Access Control
             </h3>
             <button className="text-blue-600 font-bold text-sm flex items-center gap-1">
                View Access Logs <ChevronRight size={16} />
             </button>
          </div>

          <div className="overflow-hidden bg-slate-50/50 rounded-2xl border border-slate-100">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-100/50 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                  <th className="p-6">User / Full Name</th>
                  <th className="p-6">Role</th>
                  <th className="p-6 text-center">Status</th>
                  <th className="p-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={4} className="p-12 text-center text-slate-400 font-bold uppercase text-[10px] tracking-widest"><Loader2 className="animate-spin inline-block mr-2" size={16} /> Loading Users...</td></tr>
                ) : users.length === 0 ? (
                  <tr><td colSpan={4} className="p-12 text-center text-slate-400 font-bold uppercase text-[10px] tracking-widest">No users found.</td></tr>
                ) : users.map((user) => (
                  <tr key={user.id} className="group hover:bg-white transition-colors">
                    <td className="p-6">
                      <div className="font-bold text-slate-900">{user.full_name || 'N/A'}</div>
                      <div className="text-xs text-slate-400 font-medium">UID: {user.id.slice(0,8)}...</div>
                    </td>
                    <td className="p-6">
                      <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                        user.role === 'master_admin' ? 'bg-emerald-100 text-emerald-700' : 
                        user.role === 'team_member' ? 'bg-blue-100 text-blue-700' : 'bg-slate-200 text-slate-600'
                      }`}>
                        {user.role.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-6 text-center">
                       {user.is_locked ? (
                         <div className="flex items-center justify-center gap-1 text-red-500 font-black text-[9px] uppercase tracking-widest">
                            <Lock size={12} /> Locked
                         </div>
                       ) : (
                         <div className="flex items-center justify-center gap-1 text-emerald-500 font-black text-[9px] uppercase tracking-widest">
                            <Unlock size={12} /> Active
                         </div>
                       )}
                    </td>
                    <td className="p-6 text-right">
                       {user.role === 'customer' && (
                         <button 
                           onClick={() => toggleLock(user.id, user.is_locked)}
                           disabled={toggling === user.id}
                           className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm ${
                             user.is_locked ? 'bg-emerald-500 text-white shadow-emerald-100' : 'bg-red-500 text-white shadow-red-100'
                           }`}
                         >
                           {toggling === user.id ? <Loader2 className="animate-spin" size={14} /> : user.is_locked ? 'Unlock Portal' : 'Lock Portal'}
                         </button>
                       )}
                       {user.role !== 'customer' && (
                         <span className="text-[10px] font-black uppercase tracking-widest text-slate-300 italic">Protected</span>
                       )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.section>

        {/* Existing Integrations Section */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 bg-white rounded-[3rem] p-10 border border-slate-100 shadow-xl shadow-blue-50/50 overflow-hidden relative"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-[80px] rounded-full -mr-20 -mt-20" />
          <div className="flex items-center gap-3 mb-10 relative z-10">
             <div className="p-3 bg-slate-900 text-white rounded-2xl shadow-lg shadow-slate-200">
                <Zap size={22} />
             </div>
             <h3 className="text-xl font-black text-slate-900">Digital Integrations</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
             {[
               { name: 'GoHighLevel (GHL)', desc: 'Bi-directional lead & CRM synchronization', icon: Zap, status: 'Active', color: 'blue' },
               { name: 'Global Analytics', desc: 'Real-time traffic & conversion monitoring', icon: BarChart2, status: 'Setup Required', color: 'slate' },
               { name: 'Customer Portals', desc: 'Manage secure login for external clients', icon: Layout, status: 'Ready', color: 'blue' }
             ].map((integration, i) => (
               <motion.div 
                 key={i}
                 whileHover={{ y: -5, scale: 1.02 }}
                 className="p-8 rounded-[2rem] bg-[#F9FAFF] border border-blue-50 group cursor-pointer"
               >
                 <div className="flex justify-between items-start mb-6">
                   <div className="p-4 bg-white text-blue-600 rounded-2xl shadow-sm border border-slate-50">
                     <integration.icon size={26} />
                   </div>
                   <span className={`px-3 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-full ${integration.status === 'Active' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>
                     {integration.status}
                   </span>
                 </div>
                 <h4 className="text-xl font-black text-slate-900 mb-2">{integration.name}</h4>
                 <p className="text-slate-400 text-sm font-medium leading-relaxed mb-6">{integration.desc}</p>
                 <button className="w-full py-4 bg-white border border-slate-200 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-all shadow-sm">
                   Configure
                 </button>
               </motion.div>
             ))}
          </div>
        </motion.section>

        <section>
          <div className="flex justify-between items-end mb-12">
            <h2 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">Active Estimates</h2>
            <Link href="/estimate/new" className="text-blue-600 font-bold flex items-center gap-2 group hover:gap-3 transition-all">
               Create New <div className="bg-blue-600 text-white p-2 rounded-full"><PlusCircle size={16} /></div>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {estimates.length === 0 ? (
              <div className="col-span-2 p-12 text-center bg-slate-50 rounded-[2.5rem] border border-dashed border-slate-200 text-slate-400 font-black uppercase text-xs tracking-widest">
                 No estimates found. Create one to get started.
              </div>
            ) : estimates.map((est) => (
              <motion.div 
                key={est.id}
                whileHover={{ scale: 1.02 }}
                className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row gap-6 items-start md:items-center relative overflow-hidden group"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl -mr-10 -mt-10 group-hover:bg-blue-500/10 transition-colors" />
                <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-blue-600 font-black text-xl shadow-inner relative z-10">
                   {est.id.toString().padStart(2, '0')}
                </div>
                <div className="flex-grow relative z-10">
                   <div className="flex items-center gap-2 mb-1">
                     <h4 className="text-xl font-black text-slate-900">{est.customer_name}</h4>
                     <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-black rounded-full">LIVE</span>
                   </div>
                   <p className="text-slate-400 font-medium mb-4 flex items-center gap-1"><MapPin size={14} className="text-blue-600" /> {est.customer_address}</p>
                   <div className="flex gap-4">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-500"><Layout size={14} className="text-blue-600" /> Pitch: {est.roof_pitch}</div>
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-500"><Clock size={14} className="text-blue-600" /> {new Date(est.created_at).toLocaleDateString()}</div>
                   </div>
                </div>
                <div className="text-right flex flex-col gap-2 relative z-10">
                   <span className="text-2xl font-black text-slate-900">${est.grand_total?.toLocaleString()}</span>
                   <button className="text-xs font-black uppercase tracking-widest text-blue-600 bg-blue-50 px-4 py-2 rounded-xl border border-blue-100 hover:bg-blue-600 hover:text-white transition-all">View Details</button>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}