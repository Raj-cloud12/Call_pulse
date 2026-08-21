import React, { useState } from 'react';
import { callsApi } from '../../services/api';
import confetti from 'canvas-confetti';
import {
  CheckCircle,
  Clock,
  Sparkles,
  Calendar,
  ThumbsUp,
  Flame,
  X,
  FileText,
  Send,
  Zap
} from 'lucide-react';

export const CallOutcomeModal = ({
  callData,
  isOpen,
  onClose,
  onAnalysisReady,
}) => {
  const [outcome, setOutcome] = useState('Interested');
  const [notes, setNotes] = useState(callData?.notes || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const outcomesList = [
    { label: 'Interested', icon: ThumbsUp, color: 'border-emerald-500 bg-emerald-500/10 text-emerald-400' },
    { label: 'Demo Requested', icon: Zap, color: 'border-purple-500 bg-purple-500/10 text-purple-400' },
    { label: 'Follow-up Required', icon: Clock, color: 'border-blue-500 bg-blue-500/10 text-blue-400' },
    { label: 'Converted', icon: Flame, color: 'border-emerald-400 bg-emerald-600/20 text-emerald-300' },
    { label: 'Not Interested', icon: X, color: 'border-slate-500 bg-slate-500/10 text-slate-400' },
    { label: 'Busy', icon: Clock, color: 'border-amber-500 bg-amber-500/10 text-amber-400' },
    { label: 'No Answer', icon: X, color: 'border-rose-500 bg-rose-500/10 text-rose-400' },
    { label: 'Wrong Number', icon: X, color: 'border-gray-500 bg-gray-500/10 text-gray-400' },
  ];

  const handleSubmitOutcome = async () => {
    try {
      setIsSubmitting(true);

      if (outcome === 'Converted') {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      }

      // 1. End Call on Backend
      const endRes = await callsApi.endCall({
        call_id: callData.callId,
        duration_seconds: callData.durationSeconds,
        status: ['No Answer', 'Busy', 'Wrong Number'].includes(outcome) ? outcome : 'CONNECTED',
        outcome: outcome,
        notes: notes || callData.notes,
        transcript: callData.transcript,
      });

      // 2. Trigger AI Conversation Analysis
      const aiRes = await callsApi.analyzeCall(callData.callId, {
        call_id: callData.callId,
        transcript: callData.transcript,
        outcome: outcome,
        notes: notes || callData.notes,
        customer_name: callData.lead?.name,
        company: callData.lead?.company,
      });

      onAnalysisReady({
        analysis: aiRes.data,
        call: endRes.data,
        lead: callData.lead,
        outcome,
      });
    } catch (err) {
      console.error('Failed to submit outcome and run AI', err);
      alert('Error analyzing call. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !callData) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden text-white flex flex-col">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-white">Call Completed</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Duration: {Math.floor(callData.durationSeconds / 60)}m {callData.durationSeconds % 60}s with <strong className="text-slate-200">{callData.lead?.name}</strong>
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
            Recorded
          </span>
        </div>

        {/* Outcome Selection */}
        <div className="p-6 space-y-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2.5">
              What was the outcome?
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {outcomesList.map((item) => {
                const isSelected = outcome === item.label;
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setOutcome(item.label)}
                    className={`p-3 rounded-2xl border text-xs font-semibold flex items-center space-x-2.5 transition-all cursor-pointer ${
                      isSelected
                        ? `${item.color} shadow-md ring-2 ring-blue-500/50`
                        : 'border-slate-800 bg-slate-950/40 text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Call Summary Notes */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Call Notes & Next Steps
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Customer requested a product demo and pricing quote next Tuesday..."
              className="w-full p-3 rounded-2xl bg-slate-950/70 border border-slate-800 text-slate-200 placeholder-slate-500 text-xs focus:outline-none focus:border-blue-500 transition-colors resize-none"
            />
          </div>
        </div>

        {/* Actions Footer */}
        <div className="p-6 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-700 text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmitOutcome}
            disabled={isSubmitting}
            className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-xl shadow-indigo-600/30 transition-all transform active:scale-98 cursor-pointer"
          >
            <Sparkles className={`w-4 h-4 ${isSubmitting ? 'animate-spin' : ''}`} />
            <span>{isSubmitting ? 'Running AI Conversation Intelligence...' : 'Save & Run AI Analysis'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
