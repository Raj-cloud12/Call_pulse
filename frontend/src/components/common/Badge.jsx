import React from 'react';

export const StatusBadge = ({ status }) => {
  const normalized = (status || 'NEW').toUpperCase();

  const colorMap = {
    'NEW': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    'ASSIGNED': 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    'CALLED': 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    'CONNECTED': 'bg-teal-500/10 text-teal-400 border-teal-500/20',
    'INTERESTED': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    'FOLLOW-UP': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    'DEMO': 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    'NEGOTIATION': 'bg-pink-500/10 text-pink-400 border-pink-500/20',
    'CONVERTED': 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40 font-semibold shadow-xs shadow-emerald-500/20',
    'NOT INTERESTED': 'bg-slate-500/10 text-slate-400 border-slate-500/20',
    'CLOSED': 'bg-red-500/10 text-red-400 border-red-500/20',
  };

  const style = colorMap[normalized] || 'bg-gray-500/10 text-gray-400 border-gray-500/20';

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-80 animate-pulse"></span>
      {normalized}
    </span>
  );
};

export const PriorityBadge = ({ priority }) => {
  const normalized = (priority || 'MEDIUM').toUpperCase();

  const colorMap = {
    'HIGH': 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    'MEDIUM': 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    'LOW': 'bg-slate-500/10 text-slate-400 border-slate-500/30',
  };

  const style = colorMap[normalized] || 'bg-gray-500/10 text-gray-400 border-gray-500/20';

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wider border ${style}`}>
      {normalized === 'HIGH' && '🔥 '}
      {normalized}
    </span>
  );
};

export const SentimentBadge = ({ sentiment }) => {
  const s = (sentiment || 'Neutral').toLowerCase();

  if (s.includes('pos')) {
    return (
      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
        <span className="w-2 h-2 rounded-full bg-emerald-400 mr-1.5"></span>
        Positive Sentiment
      </span>
    );
  }
  if (s.includes('neg')) {
    return (
      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-rose-500/15 text-rose-400 border border-rose-500/30">
        <span className="w-2 h-2 rounded-full bg-rose-400 mr-1.5"></span>
        Negative Sentiment
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-500/15 text-slate-300 border border-slate-500/30">
      <span className="w-2 h-2 rounded-full bg-slate-400 mr-1.5"></span>
      Neutral Sentiment
    </span>
  );
};
