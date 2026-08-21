import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { systemApi } from '../../services/api';
import { Users, ShieldCheck, PhoneCall, RefreshCw, Sparkles, Check } from 'lucide-react';

export const RoleSwitcherBanner = () => {
  const { user, isManager, switchRole } = useAuth();
  const [isResetting, setIsResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState('');

  const handleResetData = async () => {
    if (!window.confirm('Reset demo database to fresh 50+ leads, calls, and activities?')) return;
    try {
      setIsResetting(true);
      await systemApi.resetDemoData();
      setResetMessage('Database Reset!');
      setTimeout(() => {
        setResetMessage('');
        window.location.reload();
      }, 1000);
    } catch (e) {
      console.error(e);
      alert('Error resetting demo data');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="bg-gradient-to-r from-blue-900/90 via-indigo-900/90 to-purple-900/90 border-b border-indigo-500/20 text-white px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-3 backdrop-blur-md sticky top-0 z-30 shadow-md">
      <div className="flex items-center space-x-2">
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        <span className="font-semibold tracking-wide flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
          <span className="hidden sm:inline">Active Session:</span>
          <strong className="text-yellow-200">{user?.name || 'User'}</strong>
          <span className="px-1.5 py-0.5 rounded-full bg-white/10 text-[10px] font-mono uppercase tracking-wider">
            {user?.role}
          </span>
        </span>
      </div>

      <div className="flex items-center space-x-2 sm:space-x-3">
        <span className="text-indigo-200 hidden md:inline">Quick Role Switch:</span>
        <button
          onClick={() => switchRole('MANAGER')}
          className={`px-2.5 py-1 rounded-lg font-medium transition-all flex items-center space-x-1 ${
            isManager
              ? 'bg-blue-500 text-white shadow-xs'
              : 'bg-white/10 hover:bg-white/20 text-white/90'
          }`}
          title="Switch to Manager (Vikram Sethi)"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Manager View</span>
        </button>

        <button
          onClick={() => switchRole('SALESPERSON_PRIYA')}
          className={`px-2.5 py-1 rounded-lg font-medium transition-all flex items-center space-x-1 ${
            !isManager && user?.email === 'sales@callpulse.ai'
              ? 'bg-emerald-500 text-white shadow-xs'
              : 'bg-white/10 hover:bg-white/20 text-white/90'
          }`}
          title="Switch to Sales Rep (Priya Sharma)"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          <span>Priya (Rep)</span>
        </button>

        <button
          onClick={() => switchRole('SALESPERSON_RAVI')}
          className={`px-2.5 py-1 rounded-lg font-medium transition-all flex items-center space-x-1 ${
            !isManager && user?.email === 'ravi@callpulse.ai'
              ? 'bg-emerald-500 text-white shadow-xs'
              : 'bg-white/10 hover:bg-white/20 text-white/90'
          }`}
          title="Switch to Sales Rep (Ravi Kumar)"
        >
          <Users className="w-3.5 h-3.5" />
          <span>Ravi (Rep)</span>
        </button>

        <button
          onClick={handleResetData}
          disabled={isResetting}
          className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/30 font-medium transition-all flex items-center space-x-1"
          title="Reset database seed data"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
          <span>{resetMessage || 'Reset Demo Data'}</span>
        </button>
      </div>
    </div>
  );
};
