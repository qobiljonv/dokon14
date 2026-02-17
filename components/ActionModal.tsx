
import React, { useState } from 'react';
import { User, UserRole, Part, SaleItem } from '../types';
import { dataService, isFirebaseConfigured } from '../services/dataService';
import { CATEGORIES, USERS } from '../constants';
import { ShoppingCart, PlusCircle, Search, Trash2, X, CheckCircle2, ShieldCheck, Check, AlertTriangle, Database } from 'lucide-react';

interface ActionModalProps {
  user: User;
  parts: Part[];
  initialTab: 'sale' | 'inbound';
  onClose: () => void;
  onSuccess: () => void;
}

const ActionModal: React.FC<ActionModalProps> = ({ user, parts, initialTab, onClose, onSuccess }) => {
  const [activeTab, setActiveTab] = useState<'sale' | 'inbound'>(initialTab);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPart, setSelectedPart] = useState<Part | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const filteredParts = parts.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const [cart, setCart] = useState<SaleItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [isDebt, setIsDebt] = useState(false);
  const [qty, setQty] = useState<number | ''>(1);
  const [price, setPrice] = useState<number | ''>(0);
  const [hasWarranty, setHasWarranty] = useState(false);
  const [warrantyDays, setWarrantyDays] = useState(30);

  const [newPart, setNewPart] = useState({
    name: '',
    category: CATEGORIES[0],
    quantity: 0,
    costPrice: 0,
    salePrice: 0,
    partnerId: USERS.find(u => u.role === UserRole.PARTNER)?.id || 'external'
  });

  const isCloudEnabled = isFirebaseConfigured();

  const handleAddToCart = () => {
    const finalQty = Number(qty) || 0;
    const finalPrice = Number(price) || 0;

    if (!selectedPart || finalQty <= 0) return;
    if (activeTab === 'sale' && finalQty > selectedPart.quantity) {
      alert("Omborda mahsulot yetarli emas! Faqat " + selectedPart.quantity + " dona bor.");
      return;
    }
    setCart([...cart, { 
      partId: selectedPart.id, 
      partName: selectedPart.name, 
      quantity: finalQty, 
      pricePerUnit: finalPrice, 
      totalPrice: finalQty * finalPrice,
      hasWarranty,
      warrantyDays: hasWarranty ? warrantyDays : undefined
    }]);
    setSearchTerm('');
    setSelectedPart(null);
    setQty(1);
    setHasWarranty(false);
  };

  const showSuccessState = () => {
    setIsSuccess(true);
    onSuccess();
    setTimeout(() => { onClose(); }, 1500);
  };

  const submitSale = async () => {
    if (cart.length === 0) return;
    setIsSubmitting(true);
    try {
      await dataService.recordBulkSale({
        items: cart,
        customerName: customerName || 'Noma\'lum',
        isDebt
      });
      showSuccessState();
    } catch (e: any) {
      console.error(e);
      setIsSubmitting(false);
    }
  };

  const submitInbound = async () => {
    setIsSubmitting(true);
    try {
      const finalQty = Number(qty) || 0;
      const finalPrice = Number(price) || 0;

      if (selectedPart) {
          await dataService.restockPart(
            selectedPart.id, 
            finalQty, 
            finalPrice, 
            selectedPart.name,
            hasWarranty,
            hasWarranty ? `${warrantyDays} kun` : undefined
          );
      } else {
          if (!newPart.name || newPart.quantity <= 0) {
            alert("Ma'lumotlar to'liq emas!");
            setIsSubmitting(false);
            return;
          }
          await dataService.addPart({
              ...newPart,
              lastAddedDate: new Date().toISOString(),
              isWarranty: hasWarranty,
              warrantyDuration: hasWarranty ? `${warrantyDays} kun` : undefined
          });
      }
      showSuccessState();
    } catch (e: any) {
      console.error(e);
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/95 backdrop-blur-md p-6">
        <div className="bg-white w-full max-w-sm rounded-[56px] p-12 text-center animate-in zoom-in-75 duration-300 shadow-2xl">
          <div className="w-28 h-28 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce shadow-2xl shadow-emerald-500/40">
            <Check size={56} className="text-white" strokeWidth={5} />
          </div>
          <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter italic mb-3">BAJARILDI!</h2>
          <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em]">Muvaffaqiyatli saqlandi</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-end lg:items-center justify-center p-0 lg:p-4 bg-slate-900/90 animate-in fade-in duration-300 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg rounded-t-[48px] lg:rounded-[56px] shadow-2xl flex flex-col max-h-[96vh] animate-in slide-in-from-bottom-10 duration-500 overflow-hidden">
        
        {/* MODAL HEADER */}
        <div className="p-7 border-b flex items-center justify-between bg-white sticky top-0 z-10">
          <div className="flex bg-slate-100 p-1.5 rounded-2xl w-full mr-8">
            <button 
              disabled={isSubmitting}
              onClick={() => { setActiveTab('sale'); setSelectedPart(null); setSearchTerm(''); }} 
              className={`flex-1 py-3.5 rounded-xl text-[12px] font-black uppercase tracking-widest transition-all duration-300 ${activeTab === 'sale' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400'}`}
            >
              Sotuv
            </button>
            <button 
              disabled={isSubmitting}
              onClick={() => { setActiveTab('inbound'); setSelectedPart(null); setSearchTerm(''); }} 
              className={`flex-1 py-3.5 rounded-xl text-[12px] font-black uppercase tracking-widest transition-all duration-300 ${activeTab === 'inbound' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400'}`}
            >
              Kirim
            </button>
          </div>
          <button onClick={onClose} className="p-4 bg-slate-100 text-slate-500 rounded-2xl hover:bg-slate-200 transition-colors"><X size={24}/></button>
        </div>

        {/* MODAL CONTENT */}
        <div className="flex-1 overflow-y-auto p-8 lg:p-10 space-y-8 bg-white">
          {activeTab === 'sale' ? (
            <div className="space-y-8">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-3">👤 Mijoz ismi</label>
                <input 
                  className="w-full px-7 py-5 bg-white border-2 border-slate-200 rounded-[28px] text-lg font-black text-slate-900 outline-none focus:border-emerald-500 shadow-sm transition-all" 
                  placeholder="Ismini yozing..." 
                  value={customerName} 
                  onChange={(e) => setCustomerName(e.target.value)} 
                />
              </div>

              <div className="relative space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-3">🔍 Zapchast izlash</label>
                <div className="relative">
                  <Search size={22} className="absolute left-7 top-1/2 -translate-y-1/2 text-slate-300" />
                  <input 
                    className="w-full pl-16 pr-7 py-5 bg-white border-2 border-slate-200 rounded-[28px] text-lg font-black text-slate-900 outline-none focus:border-emerald-500 shadow-sm transition-all" 
                    placeholder="Zapchast nomi..." 
                    value={searchTerm} 
                    onChange={(e) => {setSearchTerm(e.target.value); setSelectedPart(null);}} 
                  />
                </div>
                {!selectedPart && searchTerm && (
                  <div className="absolute z-50 w-full mt-3 bg-white border-2 border-slate-200 rounded-[32px] shadow-2xl max-h-64 overflow-y-auto">
                    {filteredParts.length > 0 ? filteredParts.map(p => (
                      <button key={p.id} onClick={() => {setSelectedPart(p); setPrice(p.salePrice); setSearchTerm(p.name);}} className="w-full px-7 py-5 text-left hover:bg-emerald-50 border-b last:border-0 flex justify-between items-center transition-colors">
                        <span className="text-base font-black text-slate-900 italic uppercase">{p.name}</span>
                        <span className="text-[10px] font-black bg-slate-100 px-3 py-1.5 rounded-full text-slate-500">{p.quantity} ta</span>
                      </button>
                    )) : (
                      <div className="p-6 text-center text-[10px] font-black text-slate-300 uppercase italic">Zapchast topilmadi</div>
                    )}
                  </div>
                )}
              </div>

              {selectedPart && (
                <div className="p-8 bg-emerald-50 rounded-[44px] border-2 border-emerald-100 space-y-6">
                  <div className="grid grid-cols-2 gap-5">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-emerald-600 uppercase tracking-widest ml-1">Sotuv Narxi</label>
                      <input type="number" className="w-full px-5 py-5 bg-white border-2 border-emerald-200 rounded-3xl text-2xl font-black text-slate-900 outline-none" value={price} onChange={(e) => setPrice(e.target.value === '' ? '' : parseInt(e.target.value))} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-emerald-600 uppercase tracking-widest ml-1">Soni</label>
                      <input type="number" className="w-full px-5 py-5 bg-white border-2 border-emerald-200 rounded-3xl text-2xl font-black text-slate-900 text-center outline-none" value={qty} onChange={(e) => setQty(e.target.value === '' ? '' : parseInt(e.target.value))} />
                    </div>
                  </div>
                  <div className="flex items-center justify-between bg-white p-4 rounded-3xl border-2 border-emerald-200 shadow-sm">
                    <button onClick={() => setHasWarranty(!hasWarranty)} className={`flex items-center gap-3 px-5 py-3 rounded-2xl text-[10px] font-black transition-all ${hasWarranty ? 'bg-emerald-600 text-white shadow-xl' : 'bg-slate-100 text-slate-400'}`}>
                      <ShieldCheck size={20} /> {hasWarranty ? 'GARANTIYA BOR' : 'GARANTIYA YO\'Q'}
                    </button>
                    {hasWarranty && (
                      <select className="text-[12px] font-black bg-slate-50 px-4 py-2 rounded-xl text-emerald-700 outline-none" value={warrantyDays} onChange={(e) => setWarrantyDays(parseInt(e.target.value))}>
                        <option value={30}>30 kun</option>
                        <option value={90}>3 oy</option>
                        <option value={365}>1 yil</option>
                      </select>
                    )}
                  </div>
                  <button onClick={handleAddToCart} className="w-full py-5 bg-slate-900 text-white rounded-[24px] text-xs font-black uppercase tracking-[0.3em] active:scale-95 transition-all">
                    SAVATGA QO'SHISH
                  </button>
                </div>
              )}

              {cart.map((item, i) => (
                <div key={i} className="flex items-center justify-between p-6 bg-slate-50 rounded-[32px] border-2 border-slate-100 hover:shadow-xl transition-all">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <p className="text-base font-black text-slate-900 italic uppercase tracking-tighter">{item.partName}</p>
                    </div>
                    <p className="text-[10px] text-slate-400 font-black mt-1.5 uppercase italic">{item.quantity} dona • {new Intl.NumberFormat().format(item.pricePerUnit)} sum</p>
                  </div>
                  <button onClick={() => setCart(cart.filter((_, idx) => idx !== i))} className="p-4 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all"><Trash2 size={22}/></button>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-8">
              <div className="relative space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-3">📦 Zapchastni tanlang</label>
                <div className="relative">
                  <Search size={22} className="absolute left-7 top-1/2 -translate-y-1/2 text-slate-300" />
                  <input 
                    className="w-full pl-16 pr-7 py-5 bg-white border-2 border-slate-200 rounded-[28px] text-lg font-black text-slate-900 outline-none focus:border-blue-500 shadow-sm transition-all" 
                    placeholder="Qidiruv..." 
                    value={searchTerm} 
                    onChange={(e) => {setSearchTerm(e.target.value); setSelectedPart(null);}} 
                  />
                </div>
                {!selectedPart && searchTerm && (
                  <div className="absolute z-50 w-full mt-3 bg-white border-2 border-slate-200 rounded-[32px] shadow-2xl max-h-64 overflow-y-auto">
                    {filteredParts.map(p => (
                      <button key={p.id} onClick={() => {setSelectedPart(p); setPrice(p.costPrice); setSearchTerm(p.name);}} className="w-full px-7 py-5 text-left hover:bg-blue-50 border-b last:border-0 font-black text-slate-900 uppercase italic transition-colors">
                        {p.name}
                      </button>
                    ))}
                    <button onClick={() => {setSelectedPart(null); setSearchTerm(''); setNewPart({...newPart, name: searchTerm});}} className="w-full px-7 py-6 text-left bg-slate-900 text-white text-[11px] font-black uppercase tracking-[0.2em] flex items-center gap-4">
                      <PlusCircle size={26}/> YANGI ZAPCHAST QO'SHISH
                    </button>
                  </div>
                )}
              </div>

              {selectedPart ? (
                <div className="p-8 bg-blue-50 rounded-[44px] border-2 border-blue-100 space-y-6">
                  <p className="text-[10px] font-black text-blue-700 uppercase tracking-[0.2em] italic border-b border-blue-200 pb-3">{selectedPart.name}</p>
                  <div className="grid grid-cols-2 gap-5">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-blue-600 uppercase tracking-widest ml-1">Kirim Narxi</label>
                      <input type="number" className="w-full px-5 py-5 bg-white border-2 border-blue-200 rounded-3xl text-2xl font-black text-slate-900 outline-none" value={price} onChange={(e) => setPrice(e.target.value === '' ? '' : parseInt(e.target.value))} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-blue-600 uppercase tracking-widest ml-1">Soni</label>
                      <input type="number" className="w-full px-5 py-5 bg-white border-2 border-blue-200 rounded-3xl text-2xl font-black text-slate-900 text-center outline-none" value={qty} onChange={(e) => setQty(e.target.value === '' ? '' : parseInt(e.target.value))} />
                    </div>
                  </div>
                  
                  {/* KIRIM UCHUN GARANTIYA QISMI */}
                  <div className="flex items-center justify-between bg-white p-4 rounded-3xl border-2 border-blue-200 shadow-sm mt-4">
                    <button onClick={() => setHasWarranty(!hasWarranty)} className={`flex items-center gap-3 px-5 py-3 rounded-2xl text-[10px] font-black transition-all ${hasWarranty ? 'bg-blue-600 text-white shadow-xl' : 'bg-slate-100 text-slate-400'}`}>
                      <ShieldCheck size={20} /> {hasWarranty ? 'GARANTIYA BOR' : 'GARANTIYA YO\'Q'}
                    </button>
                    {hasWarranty && (
                      <select className="text-[12px] font-black bg-slate-50 px-4 py-2 rounded-xl text-blue-700 outline-none" value={warrantyDays} onChange={(e) => setWarrantyDays(parseInt(e.target.value))}>
                        <option value={30}>30 kun</option>
                        <option value={90}>3 oy</option>
                        <option value={365}>1 yil</option>
                      </select>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-6 p-8 bg-slate-50 rounded-[48px] border-2 border-slate-200 shadow-inner">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-3">Yangi zapchast nomi</label>
                    <input className="w-full px-7 py-5 bg-white border-2 border-slate-200 rounded-[24px] text-lg font-black text-slate-900 outline-none focus:border-blue-500 transition-all" placeholder="Nomini kiriting..." value={newPart.name} onChange={(e) => setNewPart({...newPart, name: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-5">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Kirim Narxi</label>
                      <input type="number" className="w-full px-5 py-5 bg-white border-2 border-slate-200 rounded-3xl text-xl font-black text-slate-900" value={newPart.costPrice || ''} onChange={(e) => setNewPart({...newPart, costPrice: parseInt(e.target.value) || 0})} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-emerald-600 uppercase tracking-widest ml-1">Sotuv Narxi</label>
                      <input type="number" className="w-full px-5 py-5 bg-white border-2 border-emerald-100 rounded-3xl text-xl font-black text-emerald-600" value={newPart.salePrice || ''} onChange={(e) => setNewPart({...newPart, salePrice: parseInt(e.target.value) || 0})} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-5">
                    <input type="number" placeholder="Soni" className="w-full px-5 py-5 bg-white border-2 border-slate-200 rounded-3xl text-xl font-black text-slate-900" value={newPart.quantity || ''} onChange={(e) => setNewPart({...newPart, quantity: parseInt(e.target.value) || 0})} />
                    <select className="w-full px-5 py-5 bg-white border-2 border-slate-200 rounded-3xl text-[10px] font-black uppercase tracking-widest outline-none" value={newPart.category} onChange={(e) => setNewPart({...newPart, category: e.target.value})}>
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="flex items-center justify-between bg-white p-4 rounded-3xl border-2 border-slate-200 shadow-sm mt-4">
                    <button onClick={() => setHasWarranty(!hasWarranty)} className={`flex items-center gap-3 px-5 py-3 rounded-2xl text-[10px] font-black transition-all ${hasWarranty ? 'bg-blue-600 text-white shadow-xl' : 'bg-slate-100 text-slate-400'}`}>
                      <ShieldCheck size={20} /> {hasWarranty ? 'GARANTIYA BOR' : 'GARANTIYA YO\'Q'}
                    </button>
                    {hasWarranty && (
                      <select className="text-[12px] font-black bg-slate-50 px-4 py-2 rounded-xl text-blue-700 outline-none" value={warrantyDays} onChange={(e) => setWarrantyDays(parseInt(e.target.value))}>
                        <option value={30}>30 kun</option>
                        <option value={90}>3 oy</option>
                        <option value={365}>1 yil</option>
                      </select>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* MODAL FOOTER */}
        <div className="p-10 lg:p-12 bg-slate-50 border-t border-slate-200">
          {activeTab === 'sale' ? (
            <div className="space-y-8">
              <div className="flex justify-between items-end px-4">
                <button 
                  disabled={isSubmitting}
                  onClick={() => setIsDebt(!isDebt)} 
                  className={`px-8 py-5 rounded-[28px] border-2 text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl ${isDebt ? 'bg-orange-600 text-white border-orange-500 shadow-orange-500/20 scale-105' : 'bg-white text-slate-400 border-slate-200 active:scale-95'}`}
                >
                  {isDebt ? '💳 QARZGA' : '💰 NAQD'}
                </button>
                <div className="text-right">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 italic">JAMI SUMMA</p>
                  <p className="text-4xl font-black text-slate-900 italic tracking-tighter">
                    {new Intl.NumberFormat().format(cart.reduce((s, i) => s + i.totalPrice, 0))} 
                    <span className="text-[12px] font-bold text-slate-400 uppercase not-italic ml-2">UZS</span>
                  </p>
                </div>
              </div>
              <button 
                onClick={submitSale} 
                disabled={cart.length === 0 || isSubmitting}
                className="w-full py-7 bg-emerald-600 text-white rounded-[32px] font-black uppercase text-sm tracking-[0.4em] shadow-2xl active:scale-[0.98] disabled:opacity-30 transition-all flex items-center justify-center gap-5"
              >
                {isSubmitting ? 'SAQLANMOQDA...' : 'SOTUVNI YAKUNLASH'} <CheckCircle2 size={28}/>
              </button>
            </div>
          ) : (
            <button 
              onClick={submitInbound}
              disabled={isSubmitting}
              className="w-full py-7 bg-blue-600 text-white rounded-[32px] font-black uppercase text-sm tracking-[0.4em] shadow-2xl active:scale-[0.98] disabled:opacity-50 transition-all flex items-center justify-center gap-5"
            >
              {isSubmitting ? 'SAQLANMOQDA...' : 'KIRIMNI TASDIQLASH'} <PlusCircle size={28}/>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActionModal;
