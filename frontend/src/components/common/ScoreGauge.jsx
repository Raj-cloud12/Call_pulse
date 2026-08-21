import React from 'react';

export const ScoreGauge = ({ score = 50, size = 'md', showLabel = true }) => {
  const numScore = Math.max(0, Math.min(100, Number(score) || 0));

  const getColor = (val) => {
    if (val >= 85) return { bg: 'bg-emerald-500', text: 'text-emerald-400', label: 'Very High', border: 'border-emerald-500/30' };
    if (val >= 70) return { bg: 'bg-blue-500', text: 'text-blue-400', label: 'High', border: 'border-blue-500/30' };
    if (val >= 50) return { bg: 'bg-amber-500', text: 'text-amber-400', label: 'Medium', border: 'border-amber-500/30' };
    if (val >= 25) return { bg: 'bg-orange-500', text: 'text-orange-400', label: 'Low', border: 'border-orange-500/30' };
    return { bg: 'bg-rose-500', text: 'text-rose-400', label: 'Very Low', border: 'border-rose-500/30' };
  };

  const { bg, text, label, border } = getColor(numScore);

  if (size === 'sm') {
    return (
      <div className="flex items-center space-x-2">
        <div className="w-16 bg-gray-700/50 rounded-full h-2 overflow-hidden">
          <div
            className={`h-full rounded-full ${bg} transition-all duration-500`}
            style={{ width: `${numScore}%` }}
          />
        </div>
        <span className={`text-xs font-bold ${text}`}>{numScore}</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col space-y-1.5">
      <div className="flex justify-between items-center text-xs">
        <span className="text-gray-400 font-medium">AI Lead Score</span>
        <span className={`font-bold ${text}`}>{numScore}/100 ({label})</span>
      </div>
      <div className="w-full bg-gray-700/40 rounded-full h-2.5 overflow-hidden p-0.5 border border-gray-700/60">
        <div
          className={`h-full rounded-full ${bg} transition-all duration-700 shadow-sm`}
          style={{ width: `${numScore}%` }}
        />
      </div>
    </div>
  );
};
