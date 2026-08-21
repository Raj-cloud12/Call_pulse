import React from 'react';
import { SentimentBadge } from '../common/Badge';
import { ScoreGauge } from '../common/ScoreGauge';
import {
  Sparkles,
  Bot,
  CheckCircle,
  Calendar,
  AlertTriangle,
  Flame,
  ArrowRight,
  TrendingUp,
  Tag,
  Clock,
  X
} from 'lucide-react';

export const AIAnalysisModal = ({
  analysisData,
  isOpen,
  onClose,
  onOpenScheduleFollowUp,
}) => {
  if (!isOpen || !analysisData) return null;

  const { analysis, lead, call, outcome } = analysisData;

  const keyTopics = analysis?.key_topics || [];
  const objections = analysis?.objections || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden text-white flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-blue-900 via-indigo-950 to-purple-950 border-b border-indigo-500/30 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-2xl bg-indigo-500/20 border border-indigo-400/40 text-indigo-300">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-xl font-bold text-white">AI Conversation Intelligence</h3>
                <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-mono uppercase tracking-wider border border-indigo-500/30">
                  Call Analysis
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Lead: <strong className="text-white">{lead?.name}</strong> {lead?.company ? `(${lead.company})` : ''} • Outcome: <span className="text-emerald-300 font-semibold">{outcome}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Executive Summary */}
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
              <Bot className="w-4 h-4" />
              Call Summary
            </span>
            <p className="text-xs text-slate-200 leading-relaxed">
              {analysis?.summary}
            </p>
          </div>

          {/* Key Metrics Grid: Sentiment, Intent, Score, Interest */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Sentiment & Intent */}
            <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800/80 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Sentiment
                </span>
                <SentimentBadge sentiment={analysis?.sentiment} />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-0.5">
                  Detected Buying Intent
                </span>
                <span className="text-xs font-semibold text-indigo-300">
                  {analysis?.intent || 'Commercial Evaluation'}
                </span>
              </div>
            </div>

            {/* AI Lead Score */}
            <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800/80">
              <ScoreGauge score={analysis?.lead_score} />
              <div className="mt-2 flex justify-between text-[11px] text-slate-400">
                <span>Interest Level:</span>
                <strong className="text-slate-200">{analysis?.interest_level || 'High'}</strong>
              </div>
            </div>
          </div>

          {/* Key Topics & Objections */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Key Topics */}
            <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800/80 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-blue-400" />
                Key Topics Discussed
              </span>
              <div className="flex flex-wrap gap-1.5">
                {keyTopics.length > 0 ? (
                  keyTopics.map((topic, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-300 border border-blue-500/20 text-[11px] font-medium"
                    >
                      {topic}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-500">General product discussion</span>
                )}
              </div>
            </div>

            {/* Objections */}
            <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800/80 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                Identified Objections
              </span>
              <div className="flex flex-wrap gap-1.5">
                {objections.length > 0 ? (
                  objections.map((obj, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/20 text-[11px] font-medium"
                    >
                      {obj}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-emerald-400 font-medium">None - Clear alignment</span>
                )}
              </div>
            </div>
          </div>

          {/* Tactical Recommendation Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/80 to-purple-950/80 border border-indigo-500/40 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-orange-400" />
                AI Recommended Next Action
              </span>
              <span className="text-[11px] text-indigo-300 flex items-center gap-1 bg-indigo-500/20 px-2 py-0.5 rounded-full">
                <Clock className="w-3 h-3" />
                {analysis?.recommended_followup_time || 'Tomorrow 2:00 PM'}
              </span>
            </div>
            <p className="text-xs text-slate-100 font-medium leading-relaxed">
              {analysis?.recommended_next_action}
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Done & View Dashboard
          </button>

          <button
            onClick={() => {
              onClose();
              if (onOpenScheduleFollowUp) {
                onOpenScheduleFollowUp({
                  lead,
                  reason: analysis?.recommended_next_action || 'Follow up on discussion',
                  recommendedTime: analysis?.recommended_followup_time,
                });
              }
            }}
            className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-xl shadow-emerald-600/25 transition-all transform active:scale-98 cursor-pointer"
          >
            <Calendar className="w-4 h-4" />
            <span>Schedule Recommended Follow-up</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
