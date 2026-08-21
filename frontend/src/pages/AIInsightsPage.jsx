import React, { useState, useEffect } from 'react';
import { analyticsApi } from '../services/api';
import { ScoreGauge } from '../components/common/ScoreGauge';
import { StatusBadge } from '../components/common/Badge';
import {
  Sparkles,
  Flame,
  AlertTriangle,
  Zap,
  TrendingUp,
  Phone,
  Target,
  ArrowRight,
  RefreshCw,
  Lightbulb,
  CheckCircle2
} from 'lucide-react';

export const AIInsightsPage = ({ onStartCall }) => {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchInsights = async () => {
    try {
      setLoading(true);
      const res = await analyticsApi.getAiInsights();
      setInsights(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  if (loading && !insights) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin" />
        <p className="text-sm font-semibold text-gray-500 dark:text-slate-400">Loading AI Intelligence Engine...</p>
      </div>
    );
  }

  const highPriorityLeads = insights?.high_priority_leads || [];
  const atRiskFollowups = insights?.at_risk_followups || [];
  const recommendations = insights?.recommendations || [];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-purple-400" />
            AI Conversation Intelligence & Predictive Signals
          </h1>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            Real-time transcript analysis, buyer sentiment scoring, objection patterns, and proactive deal alerts
          </p>
        </div>

        <button
          onClick={fetchInsights}
          className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* AI Strategy Recommendations */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-indigo-950/80 via-slate-900/90 to-purple-950/80 border border-indigo-500/40 shadow-xl space-y-4 text-white">
        <div className="flex items-center space-x-2">
          <Lightbulb className="w-5 h-5 text-yellow-400" />
          <h3 className="text-sm font-bold tracking-wide">AI Sales Strategy & Optimization Feed</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {recommendations.map((rec, i) => (
            <div
              key={i}
              className="p-4 rounded-2xl bg-slate-950/70 border border-indigo-500/20 text-xs leading-relaxed space-y-2"
            >
              <div className="flex items-center space-x-1.5 text-indigo-300 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Strategy #{i + 1}</span>
              </div>
              <p className="text-slate-200">{rec}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Two Column Section: High Intent Leads vs At-Risk Follow-ups */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* High Intent Leads (Score 80-100) */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/70 border border-gray-200 dark:border-slate-800/80 shadow-lg backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Flame className="w-5 h-5 text-orange-500" />
              <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                High Buying Intent Deals (Score ≥ 80)
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 text-xs font-bold">
              {highPriorityLeads.length} Hot Leads
            </span>
          </div>

          <div className="space-y-3">
            {highPriorityLeads.map((lead) => (
              <div
                key={lead.id}
                className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-950/60 border border-gray-200 dark:border-slate-800/80 hover:border-orange-500/40 transition-all flex items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center space-x-2">
                    <h4 className="text-xs font-bold text-gray-900 dark:text-white truncate">
                      {lead.name}
                    </h4>
                    <StatusBadge status={lead.status} />
                  </div>
                  <p className="text-[11px] text-gray-500 dark:text-slate-400 truncate">
                    {lead.company || 'Direct'} • Assigned to: <strong className="text-gray-700 dark:text-slate-300">{lead.assigned_to}</strong>
                  </p>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="w-24">
                    <ScoreGauge score={lead.lead_score} size="sm" />
                  </div>
                  <button
                    onClick={() => onStartCall(lead)}
                    className="p-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs flex items-center space-x-1 shadow-md shadow-orange-600/20 transition-all cursor-pointer shrink-0"
                    title="Call hot lead immediately"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* At-Risk Follow-ups */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/70 border border-gray-200 dark:border-slate-800/80 shadow-lg backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                Follow-ups At Risk of Dropping
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 text-xs font-bold">
              {atRiskFollowups.length} Urgent
            </span>
          </div>

          <div className="space-y-3">
            {atRiskFollowups.length === 0 ? (
              <div className="py-12 text-center text-gray-400 text-xs">All follow-ups are up to date!</div>
            ) : (
              atRiskFollowups.map((fup) => (
                <div
                  key={fup.id}
                  className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-950/60 border border-gray-200 dark:border-slate-800/80 hover:border-amber-500/40 transition-all space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-gray-900 dark:text-white">
                      {fup.customer_name} {fup.company ? `(${fup.company})` : ''}
                    </h4>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      fup.is_overdue
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    }`}>
                      {fup.is_overdue ? 'OVERDUE' : 'DUE TODAY'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-slate-300 font-medium">
                    {fup.reason}
                  </p>
                  <div className="flex items-center justify-between text-[10px] text-gray-400 pt-1">
                    <span>Scheduled: {fup.scheduled_date} at {fup.scheduled_time}</span>
                    <span className="text-indigo-400 font-medium">Rep: {fup.salesperson}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
