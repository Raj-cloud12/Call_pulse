import React from 'react';
import { Sparkles, Flame, AlertTriangle, Trophy, ArrowRight, Zap, Target } from 'lucide-react';

export const AIInsightsCard = ({ insights, onNavigateToInsights, onStartCall }) => {
  if (!insights) return null;

  return (
    <div className="rounded-3xl bg-gradient-to-br from-indigo-950/70 via-slate-900/80 to-purple-950/70 border border-indigo-500/30 p-6 shadow-xl backdrop-blur-md text-white flex flex-col justify-between space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="p-2.5 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-400">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h4 className="text-base font-bold text-white flex items-center gap-2">
              AI Conversation Intelligence
              <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] uppercase font-mono tracking-wider border border-indigo-500/30">
                Predictive Signals
              </span>
            </h4>
            <p className="text-xs text-indigo-200/70">Automated deal scoring and rep coaching suggestions</p>
          </div>
        </div>

        <button
          onClick={onNavigateToInsights}
          className="text-xs text-indigo-300 hover:text-white flex items-center gap-1 font-semibold transition-colors cursor-pointer"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Grid of Key Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {/* High Priority Leads */}
        <div className="p-4 rounded-2xl bg-slate-950/60 border border-indigo-500/20 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-orange-400 flex items-center gap-1.5 uppercase tracking-wider">
              <Flame className="w-4 h-4" />
              High Buying Intent
            </span>
            <span className="text-lg font-black text-white">{insights.high_priority_count} Deals</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Strong buying intent detected from sentiment analysis & call transcripts.
          </p>
        </div>

        {/* At Risk Followups */}
        <div className="p-4 rounded-2xl bg-slate-950/60 border border-amber-500/20 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5 uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4" />
              Follow-ups At Risk
            </span>
            <span className="text-lg font-black text-white">{insights.at_risk_count} Leads</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Pending or overdue follow-up calls requiring immediate engagement.
          </p>
        </div>

        {/* Top Performer */}
        <div className="p-4 rounded-2xl bg-slate-950/60 border border-emerald-500/20 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 uppercase tracking-wider">
              <Trophy className="w-4 h-4" />
              Top Conversion Rep
            </span>
            <span className="text-xs font-bold text-emerald-300">
              {insights.best_performer?.name || 'Priya Sharma'}
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Highest deal conversion velocity ({insights.best_performer?.conversion_rate || '25.6'}% conversion rate).
          </p>
        </div>
      </div>

      {/* AI Recommendation Banner */}
      {insights.recommendations && insights.recommendations.length > 0 && (
        <div className="p-3.5 rounded-2xl bg-indigo-950/80 border border-indigo-400/40 flex items-start space-x-3 text-xs text-indigo-100">
          <Zap className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <strong className="text-yellow-300 font-bold mr-1.5">AI Strategic Recommendation:</strong>
            <span>{insights.recommendations[0]}</span>
          </div>
        </div>
      )}
    </div>
  );
};
