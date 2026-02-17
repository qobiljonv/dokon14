
import React, { useState, useEffect } from 'react';
import { Transaction, UserRole } from '../types';
import { dataService } from '../services/dataService';
import { HandCoins, CheckCircle, User as UserIcon } from 'lucide-react';

const Debts: React.FC<{ user: any }> = ({ user }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [paymentModal, setPaymentModal] = useState<{ open: boolean, customerName: string, amount: number }>({ open: false, customerName: '', amount: 0 });
  const isSeller = user.role === UserRole.SELLER;

  useEffect(() => {
    const unsub = dataService.subscribeToData(
      () => {},
      (txs) => setTransactions(txs)
    );
    return () => unsub();
  }, []);

  const customerDebts = transactions.filter(t => t.isDebt && !t.isPaid).reduce((acc: any, curr) => {
    if (!curr.customerName) return acc;
    if (!acc[curr.customerName]) {
      acc[curr.customerName] = { total: 0, items: [] };
    }
    acc[curr.customerName].total += curr.totalPrice;
    acc[curr.customerName].items.push(curr);
    return acc;
  }, {});

  const customers = Object.keys(customerDebts);
  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('uz-UZ', { style: 'currency', currency: 'UZS', maximumFractionDigits: 0 }).format(val);

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentModal.amount <= 0) return;
    await dataService.recordCustomerPayment(paymentModal.customerName, paymentModal.amount, transactions);
    setPaymentModal({ open: false, customerName: '', amount: 0 });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="px-2">
         <h2 className="text-xl font-black text-slate-800 tracking-tight italic flex items-center gap-2 uppercase">
            <HandCoins size={20} className="text-orange-500" /> Mijoz Qarzlari
         </h2>
         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">To'lanmagan savdolar ro'yxati</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {customers.length === 0 ? (
          <div className="col-span-full py-20 text-center bg-white rounded-3xl border shadow-sm">
            <HandCoins className="mx-auto text-slate-100 mb-4" size={60} strokeWidth={1} />
            <p className="text-slate-300 font-black uppercase text-xs tracking-[0.4em] italic">Qarzlar mavjud emas</p>
          </div>
        ) : (
          customers.map((name) => (
            <div key={name} className="bg-white p-5 rounded-3xl border shadow-sm hover:shadow-md transition-all">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500">
                  <UserIcon size={20} />
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Mijoz Qarzi</span>
                  <span className="text-lg font-black text-orange-600">{formatCurrency(customerDebts[name].total)}</span>
                </div>
              </div>
              <h3 className="font-black text-slate-900 text-sm mb-4 truncate italic">{name}</h3>
              <div className="space-y-2 mb-5 border-t border-slate-50 pt-4">
                 {customerDebts[name].items.slice(0, 3).map((item: Transaction, i: number) => (
                   <div key={i} className="flex justify-between text-[11px] font-bold text-slate-500 group">
                      <span className="truncate flex-1 uppercase tracking-tighter italic">{item.partName}</span>
                      <span className="ml-2 text-slate-900">{formatCurrency(item.totalPrice).replace('UZS','')}</span>
                   </div>
                 ))}
              </div>
              {isSeller && (
                <button
                  onClick={() => setPaymentModal({ open: true, customerName: name, amount: customerDebts[name].total })}
                  className="w-full py-3 bg-emerald-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-emerald-500/10 hover:bg-emerald-700 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  <CheckCircle size={14} /> TO'LOVNI QABUL QILISH
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {paymentModal.open && (
        <div className="fixed inset-0 bg-slate-900/60 z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-xs shadow-2xl p-8 animate-in zoom-in-95">
             <div className="text-center mb-6">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">To'lov miqdori</p>
                <h3 className="text-sm font-black text-slate-900 uppercase italic">{paymentModal.customerName}</h3>
             </div>
             <form onSubmit={handlePay} className="space-y-5">
                <input autoFocus type="number" className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-black text-xl text-center focus:border-emerald-500 outline-none" value={paymentModal.amount} onChange={(e) => setPaymentModal({ ...paymentModal, amount: parseInt(e.target.value) || 0 })} />
                <div className="flex gap-3">
                   <button type="button" onClick={() => setPaymentModal({ ...paymentModal, open: false })} className="flex-1 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Bekor</button>
                   <button type="submit" className="flex-1 py-3 bg-blue-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg">SAQLASH</button>
                </div>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Debts;
