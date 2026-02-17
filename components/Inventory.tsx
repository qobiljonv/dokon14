
import React, { useState } from 'react';
import { User, UserRole, Part } from '../types';
import { dataService } from '../services/dataService';
import { Search, ShieldCheck, Edit3, Check, X } from 'lucide-react';

const Inventory: React.FC<{ user: User }> = ({ user }) => {
  const parts = dataService.getParts();
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrices, setEditPrices] = useState({ cost: 0, sale: 0 });
  const isSeller = user.role === UserRole.SELLER;
  
  const filteredParts = parts.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
  
  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('uz-UZ', { style: 'currency', currency: 'UZS', maximumFractionDigits: 0 }).format(val);

  const startEditing = (part: Part) => {
    setEditingId(part.id);
    setEditPrices({ cost: part.costPrice, sale: part.salePrice });
  };

  const savePrices = async (id: string) => {
    await dataService.updatePartPrices(id, editPrices.cost, editPrices.sale);
    setEditingId(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
        <input 
          type="text" 
          placeholder="Zapchast qidirish..." 
          className="w-full pl-12 pr-4 py-4 bg-white border-2 border-slate-100 rounded-2xl outline-none text-sm font-bold text-slate-900 shadow-sm focus:border-blue-500 transition-all" 
          value={searchTerm} 
          onChange={(e) => setSearchTerm(e.target.value)} 
        />
      </div>

      <div className="bg-white rounded-3xl border-2 border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/80 border-b-2 border-slate-100">
              <tr className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                <th className="px-6 py-5">Mahsulot</th>
                <th className="px-6 py-5 text-center">Qoldiq</th>
                <th className="px-6 py-5 text-right">Narxlar (Sotuv / Kirim)</th>
                <th className="px-6 py-5 text-right w-20"></th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-slate-50">
              {filteredParts.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-20 text-center">
                    <p className="text-slate-300 font-black uppercase text-xs italic">Mahsulot topilmadi</p>
                  </td>
                </tr>
              ) : (
                filteredParts.map((part) => (
                  <tr key={part.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2">
                        <p className="font-extrabold text-slate-900 text-sm">{part.name}</p>
                        {part.isWarranty && <ShieldCheck size={14} className="text-emerald-500" strokeWidth={3} />}
                      </div>
                      <p className="text-[9px] font-black text-slate-400 uppercase mt-1 tracking-wider">{part.category}</p>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <span className={`px-3 py-1.5 rounded-xl font-black text-xs inline-block ${
                        part.quantity <= 3 ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {part.quantity} dona
                      </span>
                    </td>
                    <td className="px-6 py-5 text-right">
                      {editingId === part.id ? (
                        <div className="flex flex-col gap-2 items-end">
                           <div className="flex items-center gap-2">
                              <span className="text-[8px] font-black text-slate-400 uppercase">Sotuv:</span>
                              <input type="number" className="w-24 px-2 py-1 border-2 border-emerald-200 rounded-lg text-xs font-black text-emerald-600 text-right" value={editPrices.sale} onChange={(e) => setEditPrices({...editPrices, sale: parseInt(e.target.value) || 0})} />
                           </div>
                           <div className="flex items-center gap-2">
                              <span className="text-[8px] font-black text-slate-400 uppercase">Kirim:</span>
                              <input type="number" className="w-24 px-2 py-1 border-2 border-slate-200 rounded-lg text-xs font-black text-slate-400 text-right" value={editPrices.cost} onChange={(e) => setEditPrices({...editPrices, cost: parseInt(e.target.value) || 0})} />
                           </div>
                        </div>
                      ) : (
                        <div>
                          <p className="font-black text-emerald-600 text-sm italic">{formatCurrency(part.salePrice).replace('UZS','')}</p>
                          {!isSeller && <p className="font-bold text-slate-400 text-[10px] italic">{formatCurrency(part.costPrice).replace('UZS','')}</p>}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-5 text-right">
                      {editingId === part.id ? (
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => savePrices(part.id)} className="p-2 bg-emerald-600 text-white rounded-xl shadow-lg"><Check size={14}/></button>
                          <button onClick={() => setEditingId(null)} className="p-2 bg-slate-200 text-slate-500 rounded-xl"><X size={14}/></button>
                        </div>
                      ) : (
                        <button onClick={() => startEditing(part)} className="p-2.5 bg-slate-100 text-slate-400 rounded-xl hover:bg-slate-900 hover:text-white transition-all opacity-0 group-hover:opacity-100">
                          <Edit3 size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Inventory;
