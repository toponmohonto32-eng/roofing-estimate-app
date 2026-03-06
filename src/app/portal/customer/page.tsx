"use client";

import { useState } from 'react';
import { FileText, Clock, ShieldCheck, MapPin, Download, ChevronRight, PenTool, CheckCircle2, MessageSquare, Image as ImageIcon, PlusCircle, Loader2 } from 'lucide-react';
import { insforge } from '@/lib/insforgeClient';

export default function CustomerPortal() {
  const [uploading, setUploading] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const { data, error } = await insforge.storage.from('photos').uploadAuto(files[i]);
        if (error) throw error;
        if (data) {
          const url = insforge.storage.from('photos').getPublicUrl(data.key);
          setPhotos(prev => [...prev, url]);
        }
      }
    } catch (err: unknown) {
      alert(`Upload failed: ${(err as Error).message}`);
    } finally {
      setUploading(false);
    }
  };
  const [projectStatus] = useState(2); // 0: Estimate, 1: Contract, 2: Scheduling, 3: Production, 4: Done

  const steps = [
    { name: 'Estimate', icon: FileText },
    { name: 'Contract', icon: PenTool },
    { name: 'Scheduling', icon: Clock },
    { name: 'Production', icon: ShieldCheck },
    { name: 'Completion', icon: CheckCircle2 }
  ];

  return (
    <div className="min-h-screen bg-[#FDFDFF] text-slate-900 font-sans">
      {/* Navigation */}
      <nav className="max-w-7xl mx-auto px-6 py-6 flex justify-between items-center border-b border-slate-50">
        <div className="flex items-center gap-3">
          <img src="https://i.ibb.co.com/JjCXRQw9/snr-linkedin-icon-26-sc-original-blue-1.jpg" alt="Snewroof" className="w-10 h-10 rounded-lg object-cover" />
          <div className="text-xl font-black tracking-tighter text-blue-600">
            Snewroof <span className="text-slate-900 font-light">Customer Portal</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
           <button className="text-xs font-black uppercase tracking-widest text-slate-400 hover:text-red-500 transition-colors">Sign Out</button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Welcome Header */}
        <header className="mb-12">
          <h1 className="text-4xl font-black text-slate-900 mb-2 tracking-tight text-center sm:text-left">Welcome back, Tom Vuong</h1>
          <div className="flex flex-col sm:flex-row items-center gap-4 text-slate-400 font-medium tracking-tight">
             <div className="flex items-center gap-2"><MapPin size={16} className="text-blue-600" /> 1245 North St, Santa Ana, CA</div>
             <div className="hidden sm:block">•</div>
             <div className="flex items-center gap-2 underline decoration-blue-200 decoration-2 underline-offset-4">License #1122623</div>
          </div>
        </header>

        {/* Real-time Project Tracking (Replicated from Provide URL) */}
        <section className="mb-12 bg-white rounded-[2.5rem] p-8 sm:p-12 border border-slate-100 shadow-xl shadow-blue-50/20">
           <div className="flex justify-between items-center mb-10">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Project Progress</h2>
              <span className="px-4 py-1.5 bg-blue-50 text-blue-600 text-xs font-black uppercase tracking-widest rounded-full">Phase: {steps[projectStatus].name}</span>
           </div>
           
           <div className="relative flex flex-col sm:flex-row justify-between gap-8 sm:gap-4">
              <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-100 -translate-y-1/2 hidden sm:block" />
              {steps.map((step, idx) => (
                <div key={idx} className="relative z-10 flex sm:flex-col items-center gap-4 sm:gap-3 group">
                   <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${idx <= projectStatus ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-slate-50 text-slate-300'}`}>
                      <step.icon size={20} />
                   </div>
                   <div className="flex flex-col sm:items-center">
                      <span className={`text-[10px] font-black uppercase tracking-widest ${idx <= projectStatus ? 'text-blue-600' : 'text-slate-300'}`}>Step 0{idx+1}</span>
                      <span className={`text-sm font-bold ${idx <= projectStatus ? 'text-slate-900' : 'text-slate-300'}`}>{step.name}</span>
                   </div>
                </div>
              ))}
           </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           {/* Left: Quick Actions & Documents */}
           <div className="lg:col-span-2 space-y-8">
              {/* Estimates & Contract (Digital Features) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:border-blue-200 transition-all group cursor-pointer">
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-6 group-hover:bg-emerald-500 group-hover:text-white transition-all">
                       <FileText size={24} />
                    </div>
                    <h3 className="text-xl font-black text-slate-900 mb-2">View Estimate</h3>
                    <p className="text-slate-400 text-sm font-medium mb-6 leading-relaxed">Review your itemized roofing estimate and scope of work details.</p>
                    <button className="flex items-center gap-2 text-emerald-600 font-black text-xs uppercase tracking-widest">Open PDF <Download size={14} /></button>
                 </div>
                 <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:border-blue-200 transition-all group cursor-pointer">
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-6 group-hover:bg-blue-600 group-hover:text-white transition-all">
                       <PenTool size={24} />
                    </div>
                    <h3 className="text-xl font-black text-slate-900 mb-2">E-Sign Contract</h3>
                    <p className="text-slate-400 text-sm font-medium mb-6 leading-relaxed">Electronically sign your roofing agreement to start production.</p>
                    <button className="flex items-center gap-2 text-blue-600 font-black text-xs uppercase tracking-widest">Sign Now <ChevronRight size={14} /></button>
                 </div>
              </div>

              {/* Photos & Media (Replicated Feature) */}
              <div className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm">
                 <div className="flex justify-between items-center mb-8">
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">Project Photos</h3>
                    <button className="px-4 py-2 bg-slate-50 text-slate-900 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-slate-100 transition-colors">Download All (ZIP)</button>
                 </div>
                 <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {photos.map((url, i) => (
                      <div key={i} className="aspect-square bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden relative group cursor-pointer shadow-sm">
                         <img src={url} alt={`Upload ${i}`} className="w-full h-full object-cover" />
                         <div className="absolute inset-0 bg-blue-600/0 group-hover:bg-blue-600/10 transition-all" />
                      </div>
                    ))}
                    {[1, 2, 3].slice(photos.length).map(i => (
                      <div key={i} className="aspect-square bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden relative group cursor-pointer">
                         <div className="absolute inset-0 bg-blue-600/0 group-hover:bg-blue-600/10 transition-all" />
                         <div className="flex items-center justify-center h-full text-slate-200">
                            <ImageIcon size={32} />
                         </div>
                      </div>
                    ))}
                    <div className="relative aspect-square">
                      <input 
                        type="file" 
                        multiple 
                        accept="image/*"
                        onChange={handleUpload}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        disabled={uploading}
                      />
                      <button className="w-full h-full border-2 border-dashed border-slate-100 rounded-2xl flex flex-col items-center justify-center text-slate-300 hover:text-blue-600 hover:border-blue-200 transition-all gap-2">
                         {uploading ? <Loader2 className="animate-spin" size={24} /> : (
                           <>
                             <PlusCircle size={24} />
                             <span className="text-[10px] font-black uppercase tracking-widest">Add Photo</span>
                           </>
                         )}
                      </button>
                    </div>
                 </div>
              </div>
           </div>

           {/* Right: Messaging & Homeowner Shield */}
           <div className="space-y-8">
              <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-xl shadow-slate-200">
                 <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-slate-900">
                       <ShieldCheck size={20} />
                    </div>
                    <h3 className="text-lg font-black tracking-tight leading-tight">Homeowner&apos;s Shield</h3>
                 </div>
                 <p className="text-slate-400 text-sm font-medium mb-6 leading-relaxed">Access your essential checklist to avoid contractor fraud and protect your rights.</p>
                 <button className="w-full py-4 bg-white/10 hover:bg-white text-white hover:text-slate-900 border border-white/10 rounded-2xl font-bold text-xs uppercase tracking-widest transition-all">View Checklist</button>
              </div>

              <div className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm flex flex-col h-[400px]">
                 <div className="flex items-center gap-3 mb-6 border-b border-slate-50 pb-4">
                    <MessageSquare size={20} className="text-blue-600" />
                    <h3 className="text-lg font-black tracking-tight text-slate-900">Project Chat</h3>
                 </div>
                 <div className="flex-grow flex flex-col items-center justify-center text-center px-4">
                    <div className="w-12 h-12 bg-slate-50 text-slate-200 rounded-full flex items-center justify-center mb-4">
                       <MessageSquare size={20} />
                    </div>
                    <p className="text-xs font-bold text-slate-400 leading-relaxed uppercase tracking-widest">No messages yet.<br />Your rep will update you soon.</p>
                 </div>
                 <div className="mt-6">
                    <input type="text" placeholder="Type a message..." className="w-full bg-slate-50 border border-slate-100 rounded-xl p-4 text-xs font-bold outline-none focus:ring-2 focus:ring-blue-100 transition-all" />
                 </div>
              </div>
           </div>
        </div>
      </main>
    </div>
  );
}