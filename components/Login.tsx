
import React, { useState } from 'react';
import { USERS } from '../constants';

interface LoginProps {
  onLogin: (username: string, password?: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(username, password);
  };

  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-indigo-600/10 rounded-full blur-[120px]"></div>
        <div className="absolute top-[20%] right-[10%] w-[15%] h-[15%] bg-emerald-600/10 rounded-full blur-[100px]"></div>
      </div>
      
      <div className="max-w-md w-full relative z-10">
        <div className="text-center mb-10 animate-in fade-in slide-in-from-top-6 duration-1000">
          <div className="w-24 h-24 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-[32px] mx-auto mb-8 flex items-center justify-center text-white text-5xl font-black shadow-2xl shadow-blue-500/30 rotate-6 hover:rotate-0 transition-all duration-500 cursor-pointer">
            C
          </div>
          <h1 className="text-5xl font-extrabold text-white tracking-tighter mb-2 italic">CARPARTS<span className="text-blue-500">PRO</span></h1>
          <p className="text-slate-500 font-black uppercase tracking-[0.3em] text-[10px]">Premium Control Systems</p>
        </div>

        <div className="bg-white/5 backdrop-blur-2xl rounded-[48px] p-10 lg:p-12 border border-white/10 shadow-2xl animate-in fade-in slide-in-from-bottom-6 duration-1000 relative">
          <div className="absolute top-0 right-10 w-20 h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-50"></div>
          
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3 ml-2">Identifikatsiya</label>
              <div className="relative">
                 <input
                  type="text"
                  required
                  placeholder="Loginni kiriting"
                  className="w-full px-8 py-5 bg-white/5 border border-white/10 rounded-[24px] focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:bg-white/10 text-white transition-all font-bold placeholder:text-slate-600"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3 ml-2">Maxfiy Parol</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="w-full px-8 py-5 bg-white/5 border border-white/10 rounded-[24px] focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:bg-white/10 text-white transition-all font-bold placeholder:text-slate-600"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-blue-500 text-white font-black py-6 rounded-[24px] hover:shadow-2xl hover:shadow-blue-500/40 transition-all transform hover:scale-[1.02] active:scale-[0.98] text-lg uppercase tracking-[0.2em] shadow-xl shadow-blue-500/20"
            >
              Kirish
            </button>
          </form>

          <div className="mt-12 pt-10 border-t border-white/5">
            <p className="text-[9px] text-slate-600 font-black uppercase tracking-[0.2em] mb-6 text-center">Tezkor Tanlash</p>
            <div className="flex flex-wrap justify-center gap-3">
              {USERS.map(u => (
                <button
                  key={u.id}
                  onClick={() => setUsername(u.username)}
                  className="px-5 py-2.5 bg-white/5 rounded-full text-[10px] font-bold text-slate-400 hover:text-white hover:bg-blue-600 hover:border-blue-500 transition-all border border-white/5 active:scale-90"
                >
                  {u.username}
                </button>
              ))}
            </div>
          </div>
        </div>
        
        <div className="mt-12 flex flex-col items-center gap-2 animate-pulse">
           <p className="text-center text-[10px] text-slate-600 font-bold uppercase tracking-[0.2em]">
            Secured by CarParts Security Lab
          </p>
          <div className="flex gap-1">
             <div className="w-1 h-1 bg-blue-500 rounded-full"></div>
             <div className="w-1 h-1 bg-indigo-500 rounded-full"></div>
             <div className="w-1 h-1 bg-blue-500 rounded-full"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
