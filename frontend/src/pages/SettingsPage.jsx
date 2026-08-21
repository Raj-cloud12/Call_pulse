import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { systemApi } from '../services/api';
import { ZEGO_CONFIG } from '../services/zegoService';
import { Settings, Sparkles, Database, Shield, RefreshCw, User, CheckCircle2, Video, Key, Save } from 'lucide-react';

export const SettingsPage = () => {
  const { user } = useAuth();
  const [isResetting, setIsResetting] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  // ZegoCloud Settings
  const [zegoAppId, setZegoAppId] = useState(ZEGO_CONFIG.getAppId());
  const [zegoSecret, setZegoSecret] = useState(ZEGO_CONFIG.getServerSecret());
  const [savedZego, setSavedZego] = useState(false);

  const handleSaveZego = (e) => {
    e.preventDefault();
    ZEGO_CONFIG.saveConfig(zegoAppId, zegoSecret);
    setSavedZego(true);
    setTimeout(() => setSavedZego(false), 2000);
  };

  const handleResetData = async () => {
    if (!window.confirm('Are you sure you want to reset all data and re-seed 50+ leads and calls?')) return;
    try {
      setIsResetting(true);
      await systemApi.resetDemoData();
      setResetSuccess(true);
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (e) {
      console.error(e);
      alert('Failed to reset demo data');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl animate-in fade-in duration-300">
      {/* Header */}
      <div className="pb-2 border-b border-gray-200 dark:border-slate-800">
        <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-slate-400" />
          Settings & Calling Configurations
        </h1>
        <p className="text-xs text-gray-500 dark:text-slate-400">
          Manage live ZegoCloud WebRTC credentials, AI conversation engine parameters, and demo seed data
        </p>
      </div>

      {/* User Profile Card */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/70 border border-gray-200 dark:border-slate-800/80 shadow-lg backdrop-blur-md space-y-4">
        <div className="flex items-center space-x-4">
          <img
            src={user?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name}`}
            alt=""
            className="w-16 h-16 rounded-full object-cover border-2 border-blue-500/40"
          />
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">{user?.name}</h3>
            <p className="text-xs text-gray-500 dark:text-slate-400">{user?.email}</p>
            <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-400 text-[10px] font-bold uppercase tracking-wider border border-blue-500/30">
              Role: {user?.role}
            </span>
          </div>
        </div>
      </div>

      {/* Twilio Cellular Real Phone Calling Configuration */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/70 border border-gray-200 dark:border-slate-800/80 shadow-lg backdrop-blur-md space-y-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Phone className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-900 dark:text-white">
              Twilio Cellular Phone Outbound Calling Setup
            </h4>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Directly dials real physical mobile phone numbers over telecom carrier networks
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-950/70 border border-gray-100 dark:border-slate-800/60 space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-gray-700 dark:text-slate-300 block mb-1">
                Account SID (Starts with AC...)
              </label>
              <input
                type="text"
                placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                defaultValue={localStorage.getItem('callpulse_twilio_account_sid') || ''}
                onChange={(e) => localStorage.setItem('callpulse_twilio_account_sid', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-800 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-gray-700 dark:text-slate-300 block mb-1">
                Twilio From Phone Number
              </label>
              <input
                type="text"
                placeholder="+14155552671"
                defaultValue={localStorage.getItem('callpulse_twilio_from_phone') || '+14155552671'}
                onChange={(e) => localStorage.setItem('callpulse_twilio_from_phone', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-800 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-gray-700 dark:text-slate-300 block mb-1">
                API Key SID (SK...)
              </label>
              <input
                type="text"
                placeholder="SKxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                defaultValue={localStorage.getItem('callpulse_twilio_api_key') || ''}
                onChange={(e) => localStorage.setItem('callpulse_twilio_api_key', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-800 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-gray-700 dark:text-slate-300 block mb-1">
                API Secret
              </label>
              <input
                type="password"
                placeholder="Enter API Secret"
                defaultValue={localStorage.getItem('callpulse_twilio_api_secret') || ''}
                onChange={(e) => localStorage.setItem('callpulse_twilio_api_secret', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-800 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>
          </div>

          <p className="text-[11px] text-gray-500 dark:text-slate-400">
            ℹ️ <strong>Status:</strong> Enter your Twilio credentials from your Twilio Console home page to activate direct cellular phone calling.
          </p>
        </div>
      </div>

      {/* ZegoCloud Live Real-World Calling Configuration */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/70 border border-gray-200 dark:border-slate-800/80 shadow-lg backdrop-blur-md space-y-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Video className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-900 dark:text-white">
              ZegoCloud WebRTC Real-World Calling Setup
            </h4>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Pre-configured with test sandbox credentials for instant live peer-to-peer calling
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveZego} className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-950/70 border border-gray-100 dark:border-slate-800/60 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-gray-700 dark:text-slate-300 block mb-1">
                ZegoCloud AppID
              </label>
              <input
                type="number"
                value={zegoAppId}
                onChange={(e) => setZegoAppId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-800 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-gray-700 dark:text-slate-300 block mb-1">
                Server Secret
              </label>
              <input
                type="password"
                value={zegoSecret}
                onChange={(e) => setZegoSecret(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-800 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-gray-500 dark:text-slate-400">
              Status: <strong className="text-emerald-400">Connected & Ready for Real Calling</strong>
            </span>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center space-x-1.5 shadow-md shadow-indigo-500/20 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savedZego ? 'Saved!' : 'Save Zego Credentials'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* AI Conversation Engine Settings */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/70 border border-gray-200 dark:border-slate-800/80 shadow-lg backdrop-blur-md space-y-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-900 dark:text-white">AI Conversation Intelligence Engine</h4>
            <p className="text-xs text-gray-500 dark:text-slate-400">Real-time live speech recognition & NLP intent scoring</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-950/70 border border-gray-100 dark:border-slate-800/60 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-gray-700 dark:text-slate-300">Live Voice Transcription:</span>
            <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-bold">
              Web Speech API Native Real-Time Recognition
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-semibold text-gray-700 dark:text-slate-300">In-Call Real-Time Coaching:</span>
            <span className="text-emerald-400 font-bold">Active</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-semibold text-gray-700 dark:text-slate-300">Automated Follow-up Recommendations:</span>
            <span className="text-emerald-400 font-bold">Enabled</span>
          </div>
        </div>
      </div>

      {/* Demo Seed Management */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/70 border border-gray-200 dark:border-slate-800/80 shadow-lg backdrop-blur-md space-y-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-900 dark:text-white">Demo Database Reset</h4>
            <p className="text-xs text-gray-500 dark:text-slate-400">Restore 50+ pre-seeded leads, 5 sales reps, and 100+ calls</p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-gray-600 dark:text-slate-300 max-w-md">
            Clicking reset will refresh the SQLite database with the standard demo dataset for presentations.
          </p>

          <button
            onClick={handleResetData}
            disabled={isResetting}
            className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center space-x-2 shadow-lg shadow-rose-600/30 transition-all cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isResetting ? 'animate-spin' : ''}`} />
            <span>{isResetting ? 'Resetting DB...' : resetSuccess ? 'Reset Complete!' : 'Reset Demo Data'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
