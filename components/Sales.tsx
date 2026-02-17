
import React from 'react';
import { User, UserRole, Transaction } from '../types';
import { dataService } from '../services/dataService';
import { ShoppingCart, Calendar } from 'lucide-react';

const Sales: React.FC<{ user: User }> = ({ user }) => {
  const transactions = dataService.getTransactions().filter(t => t.type === 'OUTBOUND').reverse();
  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('uz-UZ', { style: 'currency', currency: 'UZS', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      <div className="flex items-center justify-between px-2">
        <div>
          <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
            <ShoppingCart size={16} className="text-emerald-500" /> Oxirgi sotuvlar
          </h2>
        </div>
        <div className="text-[9px] font-bold text-slate-400 uppercase flex items-center gap-1.5 bg-white px-3 py-1 rounded-full border border-slate-200">
          <Calendar size={10} /> {new Date().toLocaleDateString()}
        </div>
      </div>

      <div className="bg-white rounded-[28px] border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100 text-[9px] font-black text-slate-400 uppercase">
              <tr>
                <th className="px-6 py-4">Mahsulot</th>
                <th className="px-6 py-4 text-center">Soni</th>
                <th className="px-6 py-4 text-right">Summa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-[11px]">
              {transactions.length === 0 ? (
                <tr><td colSpan={3} className="px-6 py-16 text-center text-slate-300 font-black uppercase">Savdo amallari mavjud emas</td></tr>
              ) : transactions.slice(0, 20).map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-900">{t.partName}</p>
                    <p className="text-[8px] text-slate-400 font-black uppercase flex items-center gap-1 mt-0.5">
                      {t.customerName || 'Mijoz —'} • {new Date(t.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-center font-black text-slate-600">{t.quantity} ta</td>
                  <td className="px-6 py-4 text-right">
                    <p className="font-black text-emerald-600">{formatCurrency(t.totalPrice).replace('UZS','')}</p>
                    {t.isDebt && <span className="text-[7px] bg-orange-500 text-white px-1.5 py-0.5 rounded-md font-black uppercase ml-auto inline-block mt-0.5">QARZ</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Sales;
