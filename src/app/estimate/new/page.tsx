"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle, Loader2, Camera, Ruler, DollarSign, Layout, PlusCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { insforge } from '@/lib/insforgeClient';
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";

// Initialize pdfMake fonts
// eslint-disable-next-line @typescript-eslint/no-explicit-any
if (typeof window !== "undefined") {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (pdfMake as any).vfs = (pdfFonts as any).pdfMake ? (pdfFonts as any).pdfMake.vfs : (pdfFonts as any).vfs;
}

const STEPS = [
  { name: "Client Info", icon: Layout },
  { name: "Media", icon: Camera },
  { name: "Measurements", icon: Ruler },
  { name: "Scope", icon: FileText },
  { name: "Pricing", icon: DollarSign },
  { name: "Review", icon: CheckCircle }
];

import { FileText } from 'lucide-react';

export default function NewEstimate() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [direction, setDirection] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  
  const [formData, setFormData] = useState({
    customerName: '', address: '', roofPitch: '',
    ridge: '0', hip: '0', valley: '0', rake: '0', eave: '0', flashing: '0', stepFlashing: '0', transition: '0',
    inspectionFindings: '', shingleType: '',
    underlayment: false, dripEdge: false, ridgeVents: false, iceWaterShield: false,
    baseCost: '0', upgrades: [] as { title: string, price: number }[]
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const newUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const { data, error } = await insforge.storage.from('photos').uploadAuto(file);
        if (error) throw error;
        if (data) {
          const publicUrl = insforge.storage.from('photos').getPublicUrl(data.key);
          newUrls.push(publicUrl);
        }
      }
      setUploadedPhotos(prev => [...prev, ...newUrls]);
    } catch (error: unknown) {
      alert(`Upload failed: ${(error as Error).message}`);
    } finally {
      setUploading(false);
    }
  };

  const nextStep = () => {
    setDirection(1);
    setCurrentStep(prev => Math.min(prev + 1, STEPS.length - 1));
  };
  const prevStep = () => {
    setDirection(-1);
    setCurrentStep(prev => Math.max(prev - 1, 0));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleUpgradeToggle = (title: string, price: number) => {
    setFormData(prev => {
      const exists = prev.upgrades.find(u => u.title === title);
      return {
        ...prev,
        upgrades: exists ? prev.upgrades.filter(u => u.title !== title) : [...prev.upgrades, { title, price }]
      };
    });
  };

  const calculateTotal = () => {
    const base = parseFloat(formData.baseCost) || 0;
    return base + formData.upgrades.reduce((acc, curr) => acc + curr.price, 0);
  };

  const handleSave = async () => {
    setIsSubmitting(true);
    try {
      const { data: estimate, error: estError } = await insforge.database
        .from('estimates')
        .insert([{
          customer_name: formData.customerName,
          customer_address: formData.address,
          roof_pitch: formData.roofPitch,
          base_total: parseFloat(formData.baseCost) || 0,
          grand_total: calculateTotal()
        }])
        .select().single();
      if (estError) throw estError;

      await insforge.database.from('measurements').insert([{
        estimate_id: estimate.id,
        ridge_length: formData.ridge,
        valley_length: formData.valley,
        eave_length: formData.eave,
        rake_length: formData.rake,
        hip_length: formData.hip,
        flashing_length: formData.flashing,
        step_flashing_length: formData.stepFlashing,
        transition_length: formData.transition
      }]);

      if (formData.upgrades.length > 0) {
        await insforge.database.from('optional_upgrades').insert(
          formData.upgrades.map(u => ({ estimate_id: estimate.id, option_title: u.title, option_price: u.price }))
        );
      }

      alert('Estimate saved successfully via InsForge!');
      router.push('/');
    } catch (error: unknown) {
      alert(`Error: ${(error as Error).message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 100 : -100,
      opacity: 0
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 100 : -100,
      opacity: 0
    })
  };

  return (
    <div className="min-h-screen bg-white md:bg-[#f8fafc] flex flex-col">
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-100 p-4 sticky top-0 z-20 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-4">
          <motion.div whileHover={{ x: -3 }} whileTap={{ scale: 0.9 }}>
            <Link href="/" className="text-slate-400 hover:text-slate-900 transition-colors bg-slate-50 p-2 rounded-xl block"><ArrowLeft size={20} /></Link>
          </motion.div>
          <h1 className="text-xl font-bold text-slate-900 hidden sm:block">Create New Estimate</h1>
        </div>
        
        <div className="flex gap-4 md:gap-8 overflow-x-auto pb-2 sm:pb-0 no-scrollbar px-4">
          {STEPS.map((step, idx) => (
            <div key={idx} className={`flex flex-col items-center gap-1 min-w-fit transition-all ${idx === currentStep ? 'opacity-100 scale-110' : 'opacity-30'}`}>
              <div className={`p-2 rounded-xl ${idx === currentStep ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-slate-100 text-slate-500'}`}>
                <step.icon size={18} />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-tighter text-slate-900">{step.name}</span>
            </div>
          ))}
        </div>
      </header>

      <main className="flex-grow flex items-center justify-center p-4 md:p-8">
        <div className="bg-white md:rounded-[3rem] shadow-xl md:shadow-2xl shadow-slate-200/50 border border-slate-100 w-full max-w-4xl min-h-[600px] overflow-hidden flex flex-col relative">
          
          <div className="flex-grow p-8 md:p-12">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentStep}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="h-full"
              >
                {currentStep === 0 && (
                  <div className="space-y-8">
                    <div className="space-y-2">
                      <h2 className="text-4xl font-black text-slate-900">Client Details</h2>
                      <p className="text-slate-400 font-medium">Capture essential customer and property information.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="group">
                        <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-3 group-focus-within:text-blue-600 transition-colors">Customer Name</label>
                        <input type="text" name="customerName" value={formData.customerName} onChange={handleChange} className="w-full bg-slate-50 border-none rounded-2xl p-4 text-slate-900 font-bold focus:ring-4 focus:ring-blue-100 outline-none transition-all placeholder:text-slate-300" placeholder="John Doe" />
                      </div>
                      <div className="group">
                        <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-3 group-focus-within:text-blue-600 transition-colors">Roof Pitch</label>
                        <input type="text" name="roofPitch" value={formData.roofPitch} onChange={handleChange} className="w-full bg-slate-50 border-none rounded-2xl p-4 text-slate-900 font-bold focus:ring-4 focus:ring-blue-100 outline-none transition-all placeholder:text-slate-300" placeholder="e.g. 6/12" />
                      </div>
                      <div className="md:col-span-2 group">
                        <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-3 group-focus-within:text-blue-600 transition-colors">Property Address</label>
                        <input type="text" name="address" value={formData.address} onChange={handleChange} className="w-full bg-slate-50 border-none rounded-2xl p-4 text-slate-900 font-bold focus:ring-4 focus:ring-blue-100 outline-none transition-all placeholder:text-slate-300" placeholder="123 Main St, Anytown, CA 92705" />
                      </div>
                    </div>
                  </div>
                )}

                {currentStep === 1 && (
                  <div className="flex flex-col items-center justify-center h-full space-y-8 py-12">
                    <motion.div 
                      animate={{ scale: [1, 1.05, 1], rotate: [0, 1, -1, 0] }}
                      transition={{ duration: 4, repeat: Infinity }}
                      className="w-32 h-32 bg-blue-50 text-blue-600 rounded-[2.5rem] flex items-center justify-center overflow-hidden"
                    >
                      {uploadedPhotos.length > 0 ? (
                        <img src={uploadedPhotos[uploadedPhotos.length - 1]} alt="Last upload" className="w-full h-full object-cover" />
                      ) : (
                        <Camera size={48} />
                      )}
                    </motion.div>
                    <div className="text-center">
                      <h2 className="text-3xl font-black text-slate-900 mb-2">Capture the Details</h2>
                      <p className="text-slate-400 max-w-sm">Attach high-resolution inspection photos. Images are compressed automatically to stay within your limits.</p>
                      {uploadedPhotos.length > 0 && <p className="text-emerald-500 font-bold mt-2">{uploadedPhotos.length} photos attached</p>}
                    </div>
                    
                    <div className="relative">
                      <input 
                        type="file" 
                        multiple 
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        disabled={uploading}
                      />
                      <motion.button 
                        whileHover={{ scale: 1.02 }} 
                        whileTap={{ scale: 0.98 }}
                        className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold flex items-center gap-3 shadow-xl shadow-slate-200"
                      >
                        {uploading ? <Loader2 className="animate-spin" /> : <>Select Files <PlusCircle size={18} /></>}
                      </motion.button>
                    </div>

                    <div className="grid grid-cols-4 gap-4 w-full max-w-md">
                      {uploadedPhotos.map((url, idx) => (
                        <div key={idx} className="aspect-square rounded-xl overflow-hidden border border-slate-100 shadow-sm">
                           <img src={url} alt={`Upload ${idx}`} className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {currentStep === 2 && (
                   <div className="space-y-8">
                      <h2 className="text-3xl font-black text-slate-900">Measurements</h2>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {['ridge', 'hip', 'valley', 'rake', 'eave', 'flashing', 'stepFlashing', 'transition'].map((m) => (
                          <div key={m} className="bg-slate-50 p-4 rounded-[1.5rem] border border-transparent focus-within:border-blue-200 focus-within:bg-white transition-all">
                             <label className="block text-[10px] font-black uppercase tracking-tighter text-slate-400 mb-1">{m}</label>
                             <input type="number" name={m} value={formData[m as keyof typeof formData] as string} onChange={handleChange} className="w-full bg-transparent border-none p-0 text-xl font-black text-slate-900 outline-none" placeholder="0" />
                          </div>
                        ))}
                      </div>
                   </div>
                )}

                {currentStep === 4 && (
                   <div className="space-y-8">
                     <h2 className="text-3xl font-black text-slate-900">Project Pricing</h2>
                     <div className="bg-blue-600 rounded-[2rem] p-8 text-white shadow-2xl shadow-blue-200 mb-10">
                        <label className="block text-xs font-bold uppercase tracking-widest text-blue-100 mb-2">Base Roofing Cost</label>
                        <div className="flex items-center text-5xl font-black gap-2">
                           <span className="text-blue-300 font-normal">$</span>
                           <input type="number" name="baseCost" value={formData.baseCost} onChange={handleChange} className="bg-transparent border-none outline-none w-full placeholder:text-blue-400" placeholder="0.00" />
                        </div>
                     </div>
                     <div className="space-y-4">
                       <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Available Upgrades</h3>
                       {[
                         { title: 'Gutter Installation (No Screen)', price: 1200 },
                         { title: 'Gutter Installation (With Protection)', price: 2500 }
                       ].map(upg => (
                         <motion.div 
                           key={upg.title} 
                           whileTap={{ scale: 0.99 }}
                           onClick={() => handleUpgradeToggle(upg.title, upg.price)}
                           className={`p-6 rounded-3xl border-2 transition-all cursor-pointer flex justify-between items-center ${formData.upgrades.find(u => u.title === upg.title) ? 'border-blue-600 bg-blue-50/50' : 'border-slate-100 hover:border-slate-200'}`}
                         >
                           <div className="flex items-center gap-4">
                             <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${formData.upgrades.find(u => u.title === upg.title) ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-200'}`}>
                               {formData.upgrades.find(u => u.title === upg.title) && <CheckCircle size={14} />}
                             </div>
                             <span className="font-bold text-slate-900">{upg.title}</span>
                           </div>
                           <span className="font-black text-blue-600">+${upg.price.toLocaleString()}</span>
                         </motion.div>
                       ))}
                     </div>
                   </div>
                )}

                {currentStep === 5 && (
                  <div className="space-y-8">
                    <h2 className="text-3xl font-black text-slate-900 text-center">Final Review</h2>
                    <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl shadow-slate-300">
                       <div className="space-y-6">
                         <div className="flex justify-between items-end border-b border-slate-800 pb-6">
                           <div>
                             <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-1">Total Estimated Investment</p>
                             <h3 className="text-5xl font-black">${calculateTotal().toLocaleString()}</h3>
                           </div>
                           <div className="text-right">
                             <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-1">Client</p>
                             <p className="font-bold">{formData.customerName || 'N/A'}</p>
                           </div>
                         </div>
                         <div className="grid grid-cols-2 gap-4 text-sm font-medium">
                            <p className="text-slate-500">Base Cost</p><p className="text-right">${parseFloat(formData.baseCost).toLocaleString()}</p>
                            <p className="text-slate-500">Upgrades</p><p className="text-right">+${(calculateTotal() - parseFloat(formData.baseCost)).toLocaleString()}</p>
                         </div>
                       </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="p-8 md:px-12 md:pb-12 bg-slate-50/50 border-t border-slate-100 flex justify-between items-center">
            <motion.button 
              whileHover={{ x: -5 }} whileTap={{ scale: 0.95 }}
              onClick={prevStep} 
              disabled={currentStep === 0 || isSubmitting}
              className={`flex items-center gap-2 font-bold transition-all ${currentStep === 0 ? 'opacity-0' : 'text-slate-400 hover:text-slate-900'}`}
            >
              <ArrowLeft size={18} /> Previous Step
            </motion.button>
            
            {currentStep < STEPS.length - 1 ? (
              <motion.button 
                whileHover={{ x: 5 }} whileTap={{ scale: 0.95 }}
                onClick={nextStep} 
                className="bg-blue-600 text-white px-10 py-4 rounded-2xl font-bold flex items-center gap-3 shadow-xl shadow-blue-200"
              >
                Continue <ArrowRight size={18} />
              </motion.button>
            ) : (
              <motion.button 
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={handleSave} 
                disabled={isSubmitting}
                className="bg-emerald-500 text-white px-10 py-4 rounded-2xl font-bold flex items-center gap-3 shadow-xl shadow-emerald-200 disabled:opacity-50"
              >
                {isSubmitting ? <Loader2 className="animate-spin" /> : <CheckCircle size={18} />} Finalize & Save
              </motion.button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}