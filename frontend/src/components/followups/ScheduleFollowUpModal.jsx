import React, { useState, useEffect } from 'react';
import { followupsApi } from '../../services/api';
import { Calendar, Clock, Sparkles, CheckCircle2, X } from 'lucide-react';

export const ScheduleFollowUpModal = ({
  initialData,
  isOpen,
  onClose,
  onScheduled,
}) => {
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('11:00');
  const [reason, setReason] = useState('');
  const [priority, setPriority] = useState('HIGH');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Default to tomorrow's date
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];
      setScheduledDate(tomorrowStr);

      if (initialData?.reason) {
        setReason(initialData.reason);
      } else {
        setReason('Follow up on pricing quote and product demo');
      }

      if (initialData?.recommendedTime) {
        setNotes(`AI Recommended Timing: ${initialData.recommendedTime}`);
      }
    }
  }, [isOpen, initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!initialData?.lead?.id || !scheduledDate || !reason) {
      alert('Please fill all required fields');
      return;
    }

    try {
      setIsSubmitting(true);
      await followupsApi.createFollowup({
        lead_id: initialData.lead.id,
        scheduled_date: scheduledDate,
        scheduled_time: scheduledTime || '11:00',
        reason: reason,
        priority: priority,
        notes: notes,
      });

      if (onScheduled) onScheduled();
      onClose();
    } catch (err) {
      console.error(err);
      alert('Error scheduling follow-up');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !initialData) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden text-gray-900 dark:text-white flex flex-col">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-emerald-600 to-teal-700 dark:from-slate-900 dark:via-emerald-950 dark:to-slate-900 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between text-white">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-white/15 backdrop-blur-xs">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Schedule Follow-up Call</h3>
              <p className="text-xs text-emerald-100 dark:text-slate-400">
                Customer: <strong className="text-white">{initialData?.lead?.name}</strong>
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                Follow-up Date *
              </label>
              <input
                type="date"
                required
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-300 dark:border-slate-800 text-xs focus:outline-none focus:border-emerald-500 text-gray-900 dark:text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                Time *
              </label>
              <input
                type="time"
                required
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-300 dark:border-slate-800 text-xs focus:outline-none focus:border-emerald-500 text-gray-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
              Priority
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['HIGH', 'MEDIUM', 'LOW'].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    priority === p
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500'
                      : 'bg-gray-50 dark:bg-slate-950/40 text-gray-600 dark:text-slate-400 border-gray-200 dark:border-slate-800'
                  }`}
                >
                  {p === 'HIGH' ? '🔥 HIGH' : p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
              Follow-up Agenda / Reason *
            </label>
            <textarea
              rows={2}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Conduct live demo with VP of Sales..."
              className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-300 dark:border-slate-800 text-xs focus:outline-none focus:border-emerald-500 text-gray-900 dark:text-white resize-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
              Internal Notes
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional reminders for calling..."
              className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-300 dark:border-slate-800 text-xs focus:outline-none focus:border-emerald-500 text-gray-900 dark:text-white"
            />
          </div>

          {/* Footer */}
          <div className="pt-3 border-t border-gray-200 dark:border-slate-800 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-slate-700 text-xs font-semibold text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center space-x-2 shadow-lg shadow-emerald-600/30 transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Scheduling...' : 'Confirm Follow-up'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
