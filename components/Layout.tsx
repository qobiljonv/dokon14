
import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { LayoutDashboard, Package, ShoppingCart, BarChart3, LogOut, User as UserIcon, HandCoins, RotateCcw, Cloud, CloudOff, Wifi, RefreshCw, Database } from 'lucide-react';
import { firebaseConfig } from '../firebaseConfig';
import { isFirebaseConfigured, getCloudSyncStatus } from '../services/dataService';

interface LayoutProps {
  user: User;
  currentPage: string;
  onNavigate: (page: any) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ user, currentPage, onNavigate, onLogout, children }) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const cloudEnabled = getCloudSyncStatus();
  const isConfigured = isFirebaseConfigured();

  useEffect(() => {
    const handleStatus = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', handleStatus);
    window.addEventListener('offline', handleStatus);
    return () => {
      window.removeEventListener('online', handleStatus);
      window.removeEventListener('offline', handleStatus);
    };
  }, []);

  const navItems = [
    { id: 'dashboard', label: 'Asosiy', icon: LayoutDashboard },
    { id: 'inventory', label: 'Ombor', icon: Package },
    { id: 'sales', label: 'Sotuv', icon: ShoppingCart },
    { id: 'debts', label: 'Qarz', icon: HandCoins },
    { id: 'returns', label: 'Qaytma', icon: RotateCcw },
    { id: 'reports', label: 'Hisobot', icon: BarChart3 },
    { id: 'sync', label: 'Tizim Holati', icon: RefreshCw },
  ];

  const translatedTitle = navItems.find(i => i.id === currentPage)?.label || currentPage;

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-[#F8FAFC]">
      {/* Desktop Sidebar */}
      <aside className="w-72 sidebar-glass text-white flex flex-col hidden lg:flex shadow-2xl relative z-20 border-r border-white/5">
        <div className="p-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/30">
              <span className="text-white font-black text-2xl italic">C</span>
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tighter leading-none uppercase">CarParts</h1>
              <span className="text-[9px] font-black text-blue-400 uppercase tracking-[0.4em]">Pro Cloud</span>
            </div>
          </div>
          
          {/* Real-time Status */}
          <div className={`mt-8 flex items-center gap-3 px-4 py-3 rounded-2xl border ${cloudEnabled && isOnline && isConfigured ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-slate-700/30 border-white/5 text-slate-400'}`}>
            <div className="relative">
              {cloudEnabled && isOnline && isConfigured && <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>}
              {cloudEnabled ? (isOnline ? <Cloud size={16} /> : <CloudOff size={16} />) : <Database size={16} />}
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest leading-none">
              {!cloudEnabled ? 'Lokal Rejim' : (isOnline && isConfigured ? 'Bulut: Onlayn' : 'Ulanishda Muammo')}
            </span>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 group ${
                currentPage === item.id 
                  ? 'bg-blue-600 text-white shadow-2xl shadow-blue-600/30 translate-x-1' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <item.icon size={20} className={`transition-transform duration-500 ${currentPage === item.id ? 'scale-110' : 'group-hover:scale-110'}`} strokeWidth={currentPage === item.id ? 3 : 2} />
              <span className="font-black text-[12px] uppercase tracking-widest">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6 mt-auto border-t border-white/5 bg-black/20">
          <div className="flex items-center gap-4 mb-6 px-2">
            <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-300 border border-white/10 shadow-inner">
              <UserIcon size={24} />
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="font-black text-[12px] text-white truncate uppercase tracking-tighter">{user.name}</p>
              <p className="text-blue-400 text-[9px] font-black uppercase tracking-[0.2em]">{user.role}</p>
            </div>
          </div>
          <button onClick={onLogout} className="w-full flex items-center justify-center gap-3 py-4 bg-red-500/10 text-red-400 hover:bg-red-600 hover:text-white rounded-2xl text-[11px] font-black uppercase tracking-[0.3em] transition-all duration-300 shadow-lg hover:shadow-red-600/20">
            <LogOut size={16} /> Chiqish
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-30 shadow-sm backdrop-blur-md bg-white/90">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-xl flex items-center justify-center text-white font-black text-lg italic shadow-xl shadow-blue-500/20">C</div>
          <h2 className="text-sm font-black text-slate-900 uppercase tracking-[0.2em] italic">{translatedTitle}</h2>
        </div>
        <div className="flex items-center gap-5">
          <div className={`relative ${cloudEnabled && isOnline ? 'text-emerald-500' : 'text-slate-400'}`}>
             {cloudEnabled && isOnline && <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>}
             {cloudEnabled ? <Wifi size={20} strokeWidth={3} /> : <Database size={20} strokeWidth={3} />}
          </div>
          <button onClick={onLogout} className="p-2.5 bg-slate-100 text-slate-500 rounded-xl active:bg-slate-200 transition-colors"><LogOut size={20} /></button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative pb-24 lg:pb-0 scroll-smooth">
        <div className="p-6 lg:p-12 max-w-[1600px] mx-auto">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-4 left-4 right-4 bg-slate-900/95 backdrop-blur-xl rounded-[32px] border border-white/10 flex items-center justify-around h-20 px-4 z-30 shadow-2xl">
        {navItems.slice(0, 5).map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`flex flex-col items-center justify-center flex-1 gap-1.5 transition-all duration-300 ${
              currentPage === item.id ? 'text-blue-400 scale-125' : 'text-slate-500'
            }`}
          >
            <item.icon size={22} strokeWidth={currentPage === item.id ? 3 : 2} />
            <span className="text-[8px] font-black uppercase tracking-tighter">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default Layout;
