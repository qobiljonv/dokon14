
import React, { useState, useEffect } from 'react';
import { Transaction, UserRole } from '../types';
import { dataService } from '../services/dataService';
import { RotateCcw, Search, AlertCircle, ShieldCheck } from 'lucide-react';

const Returns: React.FC<{ user: any }> = ({ user }) => {
  const [returns, setReturns] = useState<Transaction[]>([]);
  const [showAddReturnModal, setShowAddReturnModal] = useState(false);
  const [searchSale, setSearchSale] = useState('');
  const isSeller = user.role === UserRole.SELLER;

  useEffect(() => {
    const unsub = dataService.subscribeToData(
      () => {},
      (txs) => setReturns(txs.filter(t => t.type === 'RETURN' || t.type === 'BRAK').reverse())
    );
    return () => unsub();
  }, []);

  const sales = dataService.getTransactions().filter(t => t.type === 'OUTBOUND');
  const filteredSales = sales.filter(s => 
    s.partName.toLowerCase().includes(searchSale.toLowerCase()) || 
    s.customerName?.toLowerCase().includes(searchSale.toLowerCase())
  ).slice(0, 8);

  const handleRecordReturn = async (transactionId: string) => {
    const choice = prompt("Holatni tanlang: \n1 - Oddiy qaytma \n2 - Brak (Zarar) \n3 - Garantiya bo'yicha", "1");
    let status: 'NORMAL' | 'BRAK' | 'WARRANTY' = 'NORMAL';
    if (choice === "2") status = 'BRAK';
    if (choice === "3") status = 'WARRANTY';
    
    await dataService.recordReturn(transactionId, status);
    setShowAddReturnModal(false);
  };

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('uz-UZ', { style: 'currency', currency: 'UZS', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-black text-slate-800 italic uppercase flex items-center gap-2">
            <RotateCcw size={18} className="text-red-500" /> Qaytmalar
          </h2>
        </div>
        {isSeller && (
          <button onClick={() => setShowAddReturnModal(true)} className="px-5 py-2 bg-slate-900 text-white rounded-xl font-black text-[9px] uppercase tracking-widest shadow-lg">YANGI QAYTMA</button>
        )}
      </div>

      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <table className="w-full text-left text-[11px]">
          <thead className="bg-slate-50 border-b text-[9px] font-black text-slate-400 uppercase tracking-widest">
            <tr>
              <th className="px-4 py-3">Mahsulot</th>
              <th className="px-4 py-3 text-center">Holat</th>
              <th className="px-4 py-3 text-right">Summa</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {returns.length === 0 ? (
              <tr><td colSpan={3} className="px-4 py-10 text-center text-slate-300 font-black italic uppercase">Ma'lumot yo'q</td></tr>
            ) : returns.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3">
                  <p className="font-bold text-slate-900">{r.partName}</p>
                  <p className="text-[8px] text-slate-400 font-bold uppercase">{r.customerName || 'Noma\'lum'} • {new Date(r.date).toLocaleDateString()}</p>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-2 py-0.5 rounded-lg font-black text-[8px] uppercase tracking-widest flex items-center justify-center gap-1 mx-auto w-max ${
                    r.status === 'BRAK' ? 'bg-red-600 text-white' : 
                    r.status === 'WARRANTY' ? 'bg-emerald-600 text-white' : 'bg-blue-600 text-white'
                  }`}>
                    {r.status === 'BRAK' ? <AlertCircle size={10} /> : r.status === 'WARRANTY' ? <ShieldCheck size={10} /> : null}
                    {r.status === 'BRAK' ? 'Brak' : r.status === 'WARRANTY' ? 'Garantiya' : 'Qaytma'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-black text-slate-900">{formatCurrency(r.totalPrice).replace('UZS','')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAddReturnModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
            <div className="p-4 bg-slate-900 text-white flex justify-between items-center"><h3 className="text-[10px] font-black uppercase">Sotuvni tanlang</h3><button onClick={() => setShowAddReturnModal(false)}>&times;</button></div>
            <div className="p-4 max-h-60 overflow-y-auto space-y-2">
              <input className="w-full p-2.5 bg-slate-50 border rounded-xl text-[10px] font-bold" placeholder="Qidirish..." value={searchSale} onChange={(e) => setSearchSale(e.target.value)} />
              {filteredSales.map(sale => (
                <button key={sale.id} onClick={() => handleRecordReturn(sale.id)} className="w-full p-3 border rounded-xl text-left hover:bg-slate-50 transition-all">
                  <p className="text-[10px] font-black text-slate-900 uppercase">{sale.partName}</p>
                  <p className="text-[8px] font-bold text-slate-400 mt-0.5 uppercase">Mijoz: {sale.customerName || '—'} • {new Date(sale.date).toLocaleDateString()}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Returns;
