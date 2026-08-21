import React, { useState, useEffect } from 'react';
import { followupsApi, authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PriorityBadge } from '../components/common/Badge';
import { ScheduleFollowUpModal } from '../components/followups/ScheduleFollowUpModal';
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Phone,
  Plus,
  RefreshCw,
  XCircle,
  Calendar,
  Sparkles
} from 'lucide-react';

export const FollowUpsPage = ({ onStartCall }) => {
  const { user, isManager } = useAuth();
  const [followups, setFollowups] = useState([]);
  const [filterPeriod, setFilterPeriod] = useState('all'); // all, today, overdue, upcoming
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  const [isScheduleOpen, setIsScheduleOpen] = useState(false);

  const fetchFollowups = async () => {
    try {
      setLoading(true);
      const params = {
        filter_period: filterPeriod !== 'all' ? filterPeriod : undefined,
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
        my_only: !isManager,
        limit: 150,
      };
      const res = await followupsApi.getFollowups(params);
      setFollowups(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFollowups();
  }, [filterPeriod, statusFilter]);

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await followupsApi.updateFollowup(id, { status: newStatus });
      fetchFollowups();
    } catch (e) {
      console.error(e);
      alert('Failed to update status');
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const overdueCount = followups.filter(
    (f) => f.scheduled_date < todayStr && f.status === 'PENDING'
  ).length;
  const todayCount = followups.filter(
    (f) => f.scheduled_date === todayStr && f.status === 'PENDING'
  ).length;

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
            <CalendarClock className="w-6 h-6 text-amber-500" />
            Follow-up & Task Automation
          </h1>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            Never lose a deal to delayed follow-ups • Track callbacks, demos, and contract reviews
          </p>
        </div>

        <button
          onClick={fetchFollowups}
          className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Overdue Alert Banner if any overdue */}
      {overdueCount > 0 && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-950/80 to-amber-950/80 border border-rose-500/40 flex items-center justify-between gap-3 text-rose-100 shadow-md">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400">
              <AlertTriangle className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">
                {overdueCount} Follow-up{overdueCount > 1 ? 's' : ''} Overdue!
              </h4>
              <p className="text-[11px] text-rose-200">
                These prospects requested callback before today. Contact immediately to maintain lead warmth.
              </p>
            </div>
          </div>
          <button
            onClick={() => setFilterPeriod('overdue')}
            className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shrink-0 cursor-pointer shadow-xs"
          >
            Review Overdue
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-2 rounded-2xl bg-white dark:bg-slate-900/70 border border-gray-200 dark:border-slate-800/80 shadow-md">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
          <button
            onClick={() => setFilterPeriod('all')}
            className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer ${
              filterPeriod === 'all'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            All Follow-ups ({followups.length})
          </button>

          <button
            onClick={() => setFilterPeriod('today')}
            className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer flex items-center space-x-1.5 ${
              filterPeriod === 'today'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <span>Today's Due</span>
            {todayCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-black/20 text-[10px]">
                {todayCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setFilterPeriod('overdue')}
            className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer flex items-center space-x-1.5 ${
              filterPeriod === 'overdue'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-rose-500 dark:text-rose-400 hover:bg-rose-500/10'
            }`}
          >
            <span>Overdue</span>
            {overdueCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-900 text-rose-200 text-[10px]">
                {overdueCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setFilterPeriod('upcoming')}
            className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer ${
              filterPeriod === 'upcoming'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            Upcoming
          </button>
        </div>

        {/* Status selector */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-1.5 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 text-xs text-gray-700 dark:text-slate-300 focus:outline-none cursor-pointer"
        >
          <option value="ALL">All Statuses</option>
          <option value="PENDING">PENDING</option>
          <option value="COMPLETED">COMPLETED</option>
          <option value="MISSED">MISSED</option>
          <option value="RESCHEDULED">RESCHEDULED</option>
        </select>
      </div>

      {/* Follow-ups Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full py-12 text-center text-gray-400">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-500" />
            Loading follow-ups...
          </div>
        ) : followups.length === 0 ? (
          <div className="col-span-full py-12 text-center text-gray-400 text-xs">
            No follow-ups found for selected filters.
          </div>
        ) : (
          followups.map((fup) => {
            const isOverdue = fup.scheduled_date < todayStr && fup.status === 'PENDING';
            const isToday = fup.scheduled_date === todayStr && fup.status === 'PENDING';

            return (
              <div
                key={fup.id}
                className={`p-5 rounded-3xl border shadow-lg backdrop-blur-md transition-all flex flex-col justify-between space-y-4 ${
                  isOverdue
                    ? 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-500/40 hover:border-rose-500'
                    : isToday
                    ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-500/40 hover:border-amber-500'
                    : 'bg-white dark:bg-slate-900/70 border-gray-200 dark:border-slate-800/80 hover:border-blue-500/40'
                }`}
              >
                <div className="space-y-2.5">
                  {/* Top line: Customer & Priority */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-gray-900 dark:text-white truncate">
                        {fup.lead?.name || 'Customer'}
                      </h4>
                      <p className="text-[11px] text-gray-500 dark:text-slate-400">
                        {fup.lead?.company || 'Direct Contact'} • {fup.lead?.phone}
                      </p>
                    </div>
                    <PriorityBadge priority={fup.priority} />
                  </div>

                  {/* Reason */}
                  <div className="p-3 rounded-2xl bg-gray-50 dark:bg-slate-950/70 border border-gray-100 dark:border-slate-800/60">
                    <p className="text-xs text-gray-800 dark:text-slate-200 leading-relaxed font-medium">
                      {fup.reason}
                    </p>
                  </div>

                  {/* Scheduled Time & Assignee */}
                  <div className="flex items-center justify-between text-xs pt-1">
                    <div className="flex items-center space-x-1.5 text-gray-600 dark:text-slate-300">
                      <Clock className="w-3.5 h-3.5 text-blue-500" />
                      <span className="font-semibold">{fup.scheduled_date} at {fup.scheduled_time}</span>
                    </div>

                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      fup.status === 'COMPLETED' ? 'bg-emerald-500/20 text-emerald-400' :
                      isOverdue ? 'bg-rose-500/20 text-rose-400' :
                      'bg-amber-500/20 text-amber-400'
                    }`}>
                      {isOverdue ? 'OVERDUE' : fup.status}
                    </span>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="pt-3 border-t border-gray-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                  {fup.lead && (
                    <button
                      onClick={() => onStartCall(fup.lead)}
                      className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center space-x-1.5 shadow-md shadow-blue-500/20 transition-all cursor-pointer"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Dial Lead</span>
                    </button>
                  )}

                  <div className="flex items-center space-x-1.5 ml-auto">
                    {fup.status === 'PENDING' && (
                      <button
                        onClick={() => handleUpdateStatus(fup.id, 'COMPLETED')}
                        className="px-3 py-2 rounded-xl bg-emerald-600/15 hover:bg-emerald-600/30 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs font-semibold flex items-center space-x-1 transition-colors cursor-pointer"
                        title="Mark as completed"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Done</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
