
import React from 'react';
import { User, UserRole, Part, Transaction } from '../types';
import { dataService } from '../services/dataService';
import { USERS } from '../constants';
import { TrendingUp, Package, DollarSign, AlertTriangle, HandCoins, Plus, ShoppingBag, ArrowDownLeft, RotateCcw } from 'lucide-react';

interface DashboardProps {
  user: User;
  onNavigate: (page: any) => void;
  onAction: (mode: 'sale' | 'inbound') => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onNavigate, onAction }) => {
  const allParts = dataService.getParts(); 
  const allTxs = dataService.getTransactions();
  const stats = dataService.calculateStats(allParts, allTxs);
  const isSeller = user.role === UserRole.SELLER;
  
  const partnerProfits = USERS.filter(u => u.sharePercent).map(u => ({
    name: u.name,
    share: u.sharePercent || 0,
    amount: (stats.totalProfit * (u.sharePercent || 0)) / 100
  }));

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('uz-UZ', { style: 'currency', currency: 'UZS', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* HARAKAT TUGMALARI - FAQAT SOTUVCHI UCHUN */}
      {isSeller && (
        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={() => onAction('sale')}
            className="flex items-center justify-center gap-3 bg-emerald-600 hover:bg-emerald-700 text-white p-4 rounded-2xl shadow-lg transition-all active:scale-95 border-b-4 border-emerald-800"
          >
            <ShoppingBag size={20} strokeWidth={3} />
            <span className="text-xs font-black uppercase tracking-widest">SOTUV</span>
          </button>

          <button 
            onClick={() => onAction('inbound')}
            className="flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-2xl shadow-lg transition-all active:scale-95 border-b-4 border-blue-800"
          >
            <Plus size={20} strokeWidth={3} />
            <span className="text-xs font-black uppercase tracking-widest">KIRIM</span>
          </button>
        </div>
      )}

      {/* ASOSIY STATISTIKA */}
      <div className={`grid grid-cols-2 ${isSeller ? 'lg:grid-cols-2' : 'lg:grid-cols-4'} gap-4`}>
        {!isSeller && (
          <>
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm group">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center"><Package size={16} /></div>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider">Ombor</p>
              </div>
              <h3 className="text-lg font-black text-slate-900">{formatCurrency(stats.totalStockValue)}</h3>
            </div>
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center"><TrendingUp size={16} /></div>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider">Foyda</p>
              </div>
              <h3 className="text-lg font-black text-emerald-600">{formatCurrency(stats.totalProfit)}</h3>
            </div>
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center"><DollarSign size={16} /></div>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider">Savdo</p>
              </div>
              <h3 className="text-lg font-black text-indigo-600">{formatCurrency(stats.totalSales)}</h3>
            </div>
          </>
        )}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 bg-red-50 text-red-500 rounded-xl flex items-center justify-center"><AlertTriangle size={16} /></div>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider">Kam Qolgan</p>
          </div>
          <h3 className="text-lg font-black text-red-500">{stats.lowStockCount} ta</h3>
        </div>
      </div>

      {/* HAMKORLAR ULUSHI - IXCHAM */}
      {!isSeller && (
        <div className="bg-slate-900 p-6 rounded-[32px] shadow-xl">
          <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Hamkorlar hisob-kitobi</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {partnerProfits.map((partner, i) => (
              <div key={i} className="bg-white/5 p-4 rounded-2xl flex justify-between items-center">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block mb-1">{partner.name}</span>
                  <p className="text-lg font-black text-white">{formatCurrency(partner.amount)}</p>
                </div>
                <div className="px-3 py-1 bg-blue-600 text-white rounded-lg text-[10px] font-black italic">
                  {partner.share}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* QUICK LINKS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <button onClick={() => onNavigate('inventory')} className="flex items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200 hover:bg-slate-50 transition-all text-left">
            <Package size={18} className="text-blue-500" />
            <span className="text-[11px] font-black uppercase tracking-tighter">Ombor qoldig'i</span>
          </button>
          <button onClick={() => onNavigate('sales')} className="flex items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200 hover:bg-slate-50 transition-all text-left">
            <ShoppingBag size={18} className="text-emerald-500" />
            <span className="text-[11px] font-black uppercase tracking-tighter">Savdolar</span>
          </button>
          <button onClick={() => onNavigate('debts')} className="flex items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200 hover:bg-slate-50 transition-all text-left">
            <HandCoins size={18} className="text-orange-500" />
            <span className="text-[11px] font-black uppercase tracking-tighter">Qarzlar</span>
          </button>
          <button onClick={() => onNavigate('returns')} className="flex items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200 hover:bg-slate-50 transition-all text-left">
            <RotateCcw size={18} className="text-red-500" />
            <span className="text-[11px] font-black uppercase tracking-tighter">Qaytmalar</span>
          </button>
      </div>
    </div>
  );
};

export default Dashboard;
