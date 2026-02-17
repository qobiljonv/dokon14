
import React, { useState, useEffect } from 'react';
import { isFirebaseConfigured, getCloudSyncStatus, setCloudSyncStatus } from '../services/dataService';
import { Cloud, CheckCircle, AlertTriangle, Smartphone, Monitor, Globe, Wifi, ShieldAlert, Check, Database, Lock, Power } from 'lucide-react';

const Sync: React.FC = () => {
  const isCloudConfigured = isFirebaseConfigured();
  const cloudEnabled = getCloudSyncStatus();
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleStatus = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', handleStatus);
    window.addEventListener('offline', handleStatus);
    return () => {
      window.removeEventListener('online', handleStatus);
      window.removeEventListener('offline', handleStatus);
    };
  }, []);

  const handleToggleCloud = () => {
    if (!isCloudConfigured && !cloudEnabled) {
      alert("Avval Firebase kodlarini qo'yishingiz kerak!");
      return;
    }
    setCloudSyncStatus(!cloudEnabled);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700 pb-10">
      
      {/* ASOSIY STATUS KARTASI */}
      <div className="bg-slate-900 p-10 rounded-[56px] text-white shadow-2xl relative overflow-hidden border border-white/10">
        <div className="absolute top-[-20%] right-[-10%] w-72 h-72 bg-blue-600/20 blur-[120px] rounded-full"></div>
        
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12">
            <div className="flex items-center gap-6">
              <div className={`p-6 rounded-[32px] ${cloudEnabled ? 'bg-emerald-500 shadow-emerald-500/40' : 'bg-slate-700'} shadow-2xl transition-all`}>
                <Database size={44} strokeWidth={2.5} />
              </div>
              <div>
                <h2 className="text-3xl font-black uppercase tracking-tighter italic leading-none">Tizim Boshqaruvi</h2>
                <p className={`text-[10px] font-black uppercase tracking-[0.4em] mt-3 flex items-center gap-2 ${cloudEnabled ? 'text-emerald-400' : 'text-slate-400'}`}>
                  {cloudEnabled ? <><CheckCircle size={14} /> Masofaviy: Yoqilgan</> : <><Power size={14} /> Lokal rejim faol</>}
                </p>
              </div>
            </div>

            {/* CLOUD TOGGLE SWITCH */}
            <button 
              onClick={handleToggleCloud}
              className={`px-8 py-5 rounded-3xl flex items-center gap-4 transition-all active:scale-95 font-black uppercase text-[10px] tracking-widest ${
                cloudEnabled 
                ? 'bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20' 
                : 'bg-emerald-500 text-white shadow-xl shadow-emerald-500/30'
              }`}
            >
              {cloudEnabled ? <><Power size={18}/> Bulutni O'chirish</> : <><Cloud size={18}/> Bulutni Yoqish</>}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-7 rounded-[32px] border bg-white/5 border-white/10">
              <div className="flex items-center gap-4 mb-4">
                <Monitor size={24} className="text-emerald-400" />
                <span className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-300">Bu Qurilma (Notebook)</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50"></div>
                <span className="text-xs font-black uppercase tracking-widest italic">Ma'lumotlar saqlanmoqda</span>
              </div>
            </div>
            
            <div className={`p-7 rounded-[32px] border ${cloudEnabled && isOnline ? 'bg-white/5 border-white/10' : 'bg-slate-800/50 border-white/5'}`}>
              <div className="flex items-center gap-4 mb-4">
                <Cloud size={24} className={cloudEnabled && isOnline ? "text-blue-400" : "text-slate-500"} />
                <span className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-300">Masofaviy Boshqaruv (Cloud)</span>
              </div>
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${cloudEnabled && isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-600'}`}></div>
                <span className="text-xs font-black uppercase tracking-widest italic">
                  {!cloudEnabled ? 'O\'chirilgan' : (isOnline ? 'Bulutga ulanish faol' : 'Internet yo\'q')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {!cloudEnabled && (
        <div className="bg-amber-50 border-2 border-amber-100 p-8 rounded-[40px] flex items-center gap-6">
          <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center shrink-0">
            <Lock size={32} />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-black text-amber-900 uppercase tracking-widest italic">Lokal Rejim Faol</h3>
            <p className="text-[11px] font-bold text-amber-700 uppercase leading-relaxed">
              Tizim hozir faqat ushbu notebookda ishlaydi. Ma'lumotlar boshqa telefonlarda ko'rinmaydi. 
              Sinxronizatsiya uchun yuqoridagi "Bulutni Yoqish" tugmasini bosing.
            </p>
          </div>
        </div>
      )}

      {/* ISHLASH TARTIBI */}
      <div className="bg-white p-12 rounded-[56px] border-2 border-slate-100 shadow-xl space-y-10">
        <h3 className="text-sm font-black text-slate-900 uppercase tracking-[0.4em] flex items-center gap-4">
          <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div> Tizim xavfsizligi
        </h3>
        
        <div className="grid grid-cols-1 gap-5">
          {[
            { t: "DOIMIY LOKAL SAQLASH", d: "Bulut o'chiq bo'lsa ham, barcha kiritilgan zapchastlar va sotuvlar ushbu notebookda saqlanib qoladi.", icon: <Database size={20}/> },
            { t: "XAVFSIZ SINXRONIZATSIYA", d: "Bulut yoqilganda barcha ma'lumotlar shifrlangan holda xavfsiz bazaga uzatiladi va telefonlar bilan bog'lanadi.", icon: <Check size={20}/> },
            { t: "MUSTAQIL ISHLASH", d: "Internet o'chsa tizim to'xtab qolmaydi, ulanish tiklanganda ma'lumotlar o'zi avtomat ravishda bulutga yuklanadi.", icon: <Wifi size={20}/> }
          ].map((item, i) => (
            <div key={i} className="flex gap-8 p-8 bg-slate-50/50 rounded-[36px] border border-slate-100 hover:bg-white hover:shadow-lg transition-all group">
              <div className="w-12 h-12 bg-white text-emerald-500 rounded-2xl flex items-center justify-center shadow-sm group-hover:bg-emerald-500 group-hover:text-white transition-all">
                {item.icon}
              </div>
              <div className="space-y-2">
                <p className="text-xs font-black text-slate-900 uppercase italic tracking-[0.2em]">{item.t}</p>
                <p className="text-xs font-bold text-slate-500 leading-relaxed uppercase opacity-70">{item.d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Sync;
