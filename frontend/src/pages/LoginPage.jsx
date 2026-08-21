import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Headphones, Sparkles, Shield, PhoneCall, ArrowRight, Lock, Mail, User } from 'lucide-react';

export const LoginPage = () => {
  const { login, register } = useAuth();
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('SALESPERSON');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      setIsLoading(true);
      if (isRegisterMode) {
        await register({ name, email, password, role });
      } else {
        await login(email, password);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.detail || 'Authentication failed. Please check credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemoLogin = async (demoEmail) => {
    setErrorMsg('');
    try {
      setIsLoading(true);
      await login(demoEmail, 'demo123');
    } catch (err) {
      console.error(err);
      setErrorMsg('Demo login failed. Make sure backend server is running.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 text-white relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md space-y-6 relative z-10">
        {/* Brand Logo */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-purple-600 text-white shadow-xl shadow-blue-500/30 mb-2">
            <Headphones className="w-7 h-7" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            CallPulse <span className="text-blue-400">AI</span>
          </h1>
          <p className="text-xs text-slate-400 font-medium tracking-wide">
            "Turn Every Call Into Sales Intelligence"
          </p>
        </div>

        {/* 1-Click Quick Demo Login Section */}
        <div className="p-4 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl backdrop-blur-md space-y-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
            1-Click Demo Accounts
          </span>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => handleQuickDemoLogin('manager@callpulse.ai')}
              disabled={isLoading}
              className="p-3 rounded-2xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-left transition-all cursor-pointer group"
            >
              <div className="flex items-center space-x-1.5 text-blue-400 font-bold text-xs">
                <Shield className="w-3.5 h-3.5" />
                <span>Manager Login</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5 truncate">Vikram Sethi</p>
            </button>

            <button
              onClick={() => handleQuickDemoLogin('sales@callpulse.ai')}
              disabled={isLoading}
              className="p-3 rounded-2xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-left transition-all cursor-pointer group"
            >
              <div className="flex items-center space-x-1.5 text-emerald-400 font-bold text-xs">
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Salesperson Login</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5 truncate">Priya Sharma</p>
            </button>
          </div>
        </div>

        {/* Form Container */}
        <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-2xl backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h2 className="text-sm font-bold text-slate-200">
              {isRegisterMode ? 'Create CallPulse Account' : 'Sign in with Credentials'}
            </h2>
            <button
              onClick={() => {
                setIsRegisterMode(!isRegisterMode);
                setErrorMsg('');
              }}
              className="text-xs text-blue-400 hover:text-blue-300 font-semibold cursor-pointer"
            >
              {isRegisterMode ? 'Existing User? Sign In' : 'New Account'}
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {isRegisterMode && (
              <>
                <div>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your Name"
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">Account Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    <option value="SALESPERSON">Sales Representative</option>
                    <option value="MANAGER">Sales Manager / Admin</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@callpulse.ai"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-lg shadow-blue-600/30 transition-all cursor-pointer transform active:scale-98"
            >
              <span>{isLoading ? 'Authenticating...' : isRegisterMode ? 'Create Account' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
