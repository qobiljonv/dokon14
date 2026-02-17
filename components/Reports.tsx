
import React from 'react';
import { User, UserRole, Transaction } from '../types';
import { dataService } from '../services/dataService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Download, FileText, Calendar, Lock } from 'lucide-react';

const Reports: React.FC<{ user: User }> = ({ user }) => {
  const transactions = dataService.getTransactions();
  const isSeller = user.role === UserRole.SELLER;
  const sales = transactions.filter(t => t.type === 'OUTBOUND' || t.type === 'DEBT_PAYMENT');
  const parts = dataService.getParts();

  const categoryData = parts.reduce((acc: any[], part) => {
    const existing = acc.find(a => a.name === part.category);
    const categorySales = sales.filter(s => s.partId === part.id || s.partName.includes(part.name)).reduce((sum, s) => sum + s.totalPrice, 0);
    
    if (existing) {
      existing.value += categorySales;
    } else {
      acc.push({ name: part.category, value: categorySales });
    }
    return acc;
  }, []).filter(item => item.value > 0);

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('uz-UZ', { style: 'currency', currency: 'UZS', maximumFractionDigits: 0 }).format(val);

  const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Hisobotlar</h2>
          <p className="text-slate-500 font-medium">{isSeller ? 'Amallar tarixi ro\'yxati' : 'Barcha savdo va harakatlar tahlili'}</p>
        </div>
        {!isSeller && (
          <button 
            onClick={() => window.print()} 
            className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/10 active:scale-95"
          >
            <Download size={18} />
            PDF yuklash
          </button>
        )}
      </div>

      {!isSeller ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                <FileText size={20} />
              </div>
              <h3 className="text-lg font-black text-slate-800 uppercase tracking-widest">Kategoriyalar bo'yicha savdo</h3>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" width={120} axisLine={false} tickLine={false} tick={{fill: '#64748b', fontWeight: 'bold', fontSize: 12}} />
                  <Tooltip 
                    formatter={(value: number) => formatCurrency(value)}
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="value" fill="#2563eb" radius={[0, 8, 8, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm flex flex-col">
            <h3 className="text-lg font-black text-slate-800 uppercase tracking-widest mb-8">Savdo Ulushi</h3>
            <div className="flex-1 min-h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-8 space-y-3">
              {categoryData.map((entry, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <span className="text-slate-500 font-bold text-xs">{entry.name}</span>
                  </div>
                  <span className="text-slate-900 font-black text-xs">{formatCurrency(entry.value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-blue-50 border border-blue-100 p-8 rounded-[32px] flex items-center gap-6">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center">
            <Lock size={32} />
          </div>
          <div>
            <h3 className="text-xl font-black text-blue-900">Moliyaviy tahlil yopiq</h3>
            <p className="text-blue-700 font-medium">Umumiy jami summalar va grafiklar faqat hamkorlar uchun ochiq. Siz faqat oxirgi amallarni ko'rishingiz mumkin.</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-50 bg-slate-50/50 flex items-center justify-between">
          <h3 className="font-black text-slate-800 uppercase tracking-widest text-sm">Amallar Reestri</h3>
          <div className="flex items-center gap-2 text-slate-400 text-xs font-bold">
            <Calendar size={14} />
            <span>OXIRGI AMALLAR</span>
          </div>
        </div>
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/30">
              <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Sana</th>
              <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Tur</th>
              <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Mahsulot</th>
              <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Summa</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {transactions.slice().reverse().map((t) => (
              <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-8 py-4 text-xs font-bold text-slate-500">{new Date(t.date).toLocaleDateString()}</td>
                <td className="px-8 py-4">
                  <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                    t.type === 'INBOUND' ? 'bg-blue-50 text-blue-700 border-blue-100' : 
                    t.type === 'OUTBOUND' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                    t.type === 'DEBT_PAYMENT' ? 'bg-orange-50 text-orange-700 border-orange-100' :
                    'bg-red-50 text-red-700 border-red-100'
                  }`}>
                    {t.type === 'INBOUND' ? 'Kirim' : t.type === 'OUTBOUND' ? 'Savdo' : t.type === 'DEBT_PAYMENT' ? 'Qarz to\'lovi' : 'Qaytarish'}
                  </span>
                </td>
                <td className="px-8 py-4 font-bold text-slate-900 text-sm">{t.partName}</td>
                <td className={`px-8 py-4 text-right font-black text-sm ${
                  t.type === 'INBOUND' ? 'text-slate-400' : 'text-emerald-600'
                }`}>
                  {formatCurrency(t.totalPrice)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Reports;
