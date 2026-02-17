
import React, { useState, useEffect } from 'react';
import { User, Part, Transaction } from './types';
import { USERS } from './constants';
import { dataService, isFirebaseConfigured } from './services/dataService';
import Login from './components/Login';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import Sales from './components/Sales';
import Reports from './components/Reports';
import Debts from './components/Debts';
import Returns from './components/Returns';
import ActionModal from './components/ActionModal';
import Sync from './components/Sync';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [parts, setParts] = useState<Part[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'inventory' | 'sales' | 'reports' | 'debts' | 'returns' | 'sync'>('dashboard');
  const [modalMode, setModalMode] = useState<'sale' | 'inbound' | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('authed_user_v2');
    if (savedUser) setUser(JSON.parse(savedUser));

    // Safety timeout: Agarda ulanish juda uzoq cho'zilsa, yuklanishni to'xtatamiz
    const timeout = setTimeout(() => {
      setIsLoading(false);
    }, 5000);

    const unsubscribe = dataService.subscribeToData(
      (newParts) => { 
        setParts(newParts); 
        setIsLoading(false); 
        clearTimeout(timeout);
      },
      (newTxs) => setTransactions(newTxs)
    );

    return () => {
      unsubscribe();
      clearTimeout(timeout);
    };
  }, []);

  const handleLogin = (username: string, password?: string) => {
    if (password !== 'D12345') { alert('Parol xato!'); return; }
    const foundUser = USERS.find(u => u.username === username);
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('authed_user_v2', JSON.stringify(foundUser));
    } else {
      alert('Foydalanuvchi topilmadi!');
    }
  };

  const handleActionOpen = (mode: 'sale' | 'inbound') => {
    setModalMode(mode);
  };

  if (!user) return <Login onLogin={handleLogin} />;

  if (isLoading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-[#0F172A] text-white p-6">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-blue-500/20 rounded-full"></div>
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin absolute top-0 left-0 shadow-[0_0_20px_rgba(59,130,246,0.3)]"></div>
        </div>
        <div className="mt-8 text-center">
          <h2 className="text-sm font-black uppercase tracking-[0.5em] italic text-blue-400 animate-pulse">CARPARTS PRO</h2>
          <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mt-2">Baza bilan aloqa o'rnatilmoqda...</p>
        </div>
      </div>
    );
  }

  return (
    <Layout user={user} currentPage={currentPage} onNavigate={setCurrentPage} onLogout={() => {
      setUser(null);
      localStorage.removeItem('authed_user_v2');
    }}>
      {currentPage === 'dashboard' && (
        <Dashboard 
          user={user} 
          onNavigate={setCurrentPage} 
          onAction={handleActionOpen}
        />
      )}
      {currentPage === 'inventory' && <Inventory user={user} />}
      {currentPage === 'sales' && <Sales user={user} />}
      {currentPage === 'debts' && <Debts user={user} />}
      {currentPage === 'returns' && <Returns user={user} />}
      {currentPage === 'sync' && <Sync />}
      {currentPage === 'reports' && <Reports user={user} />}

      {modalMode && (
        <ActionModal 
          user={user} 
          parts={parts} 
          initialTab={modalMode}
          onClose={() => setModalMode(null)}
          onSuccess={() => {}}
        />
      )}
    </Layout>
  );
};

export default App;
