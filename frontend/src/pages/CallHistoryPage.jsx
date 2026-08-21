import React, { useState, useEffect } from 'react';
import { callsApi, authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { SentimentBadge } from '../components/common/Badge';
import { ScoreGauge } from '../components/common/ScoreGauge';
import { AIAnalysisModal } from '../components/ai/AIAnalysisModal';
import {
  PhoneCall,
  Search,
  Filter,
  Sparkles,
  Clock,
  User,
  Calendar,
  FileText,
  Bot,
  RefreshCw,
  Play
} from 'lucide-react';

export const CallHistoryPage = ({ onOpenScheduleFollowUp }) => {
  const { user, isManager } = useAuth();
  const [calls, setCalls] = useState([]);
  const [salespeople, setSalespeople] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [outcomeFilter, setOutcomeFilter] = useState('ALL');
  const [salespersonFilter, setSalespersonFilter] = useState('');
  const [myCallsOnly, setMyCallsOnly] = useState(!isManager);

  // Selected Call for AI Intelligence Drawer
  const [selectedAnalysisData, setSelectedAnalysisData] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchCalls = async () => {
    try {
      setLoading(true);
      const params = {
        outcome: outcomeFilter !== 'ALL' ? outcomeFilter : undefined,
        salesperson_id: salespersonFilter || undefined,
        my_calls_only: myCallsOnly,
        limit: 150,
      };
      const [callsRes, repsRes] = await Promise.all([
        callsApi.getCalls(params),
        authApi.getSalespeople(),
      ]);
      setCalls(callsRes.data);
      setSalespeople(repsRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCalls();
  }, [outcomeFilter, salespersonFilter, myCallsOnly]);

  const handleOpenAnalysis = (call) => {
    if (call.analysis) {
      setSelectedAnalysisData({
        analysis: call.analysis,
        call: call,
        lead: call.lead,
        outcome: call.outcome,
      });
      setIsModalOpen(true);
    } else {
      // Trigger instant analysis if not yet generated
      callsApi.analyzeCall(call.id, {
        call_id: call.id,
        transcript: call.transcript,
        outcome: call.outcome,
        notes: call.notes,
        customer_name: call.lead?.name,
        company: call.lead?.company,
      }).then((res) => {
        setSelectedAnalysisData({
          analysis: res.data,
          call: call,
          lead: call.lead,
          outcome: call.outcome,
        });
        setIsModalOpen(true);
      });
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
            <PhoneCall className="w-6 h-6 text-blue-500" />
            Call Activity & AI Intelligence Records
          </h1>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            Audit recordings, live timestamps, customer sentiments, and conversation scores
          </p>
        </div>

        <button
          onClick={fetchCalls}
          className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 text-xs font-semibold text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 flex items-center space-x-1.5 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Calls</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/70 border border-gray-200 dark:border-slate-800/80 shadow-md backdrop-blur-md flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={outcomeFilter}
            onChange={(e) => setOutcomeFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 text-gray-700 dark:text-slate-300 focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            <option value="ALL">All Outcomes</option>
            <option value="Interested">Interested</option>
            <option value="Demo Requested">Demo Requested</option>
            <option value="Follow-up Required">Follow-up Required</option>
            <option value="Converted">Converted</option>
            <option value="Not Interested">Not Interested</option>
            <option value="Busy">Busy</option>
            <option value="No Answer">No Answer</option>
          </select>

          {isManager && (
            <select
              value={salespersonFilter}
              onChange={(e) => setSalespersonFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 text-gray-700 dark:text-slate-300 focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="">All Sales Reps</option>
              {salespeople.map((rep) => (
                <option key={rep.id} value={rep.id}>
                  {rep.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <span className="text-gray-500 dark:text-slate-400 font-medium">
          Showing {calls.length} logged call sessions
        </span>
      </div>

      {/* Calls Table */}
      <div className="rounded-3xl bg-white dark:bg-slate-900/70 border border-gray-200 dark:border-slate-800/80 shadow-lg overflow-hidden backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 dark:bg-slate-950 text-gray-500 dark:text-slate-400 uppercase tracking-wider font-semibold border-b border-gray-200 dark:border-slate-800">
              <tr>
                <th className="p-4">Customer & Company</th>
                <th className="p-4">Salesperson</th>
                <th className="p-4">Date & Time</th>
                <th className="p-4">Duration</th>
                <th className="p-4">Outcome</th>
                <th className="p-4">AI Score</th>
                <th className="p-4">Sentiment</th>
                <th className="p-4 text-right">AI Analysis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60 text-gray-800 dark:text-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-gray-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-500" />
                    Loading call history...
                  </td>
                </tr>
              ) : calls.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-gray-400">
                    No calls recorded matching your filters.
                  </td>
                </tr>
              ) : (
                calls.map((call) => {
                  return (
                    <tr
                      key={call.id}
                      className="hover:bg-blue-50/40 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="p-4">
                        <div className="font-bold text-gray-900 dark:text-white">
                          {call.lead?.name || 'Customer'}
                        </div>
                        <div className="text-[11px] text-gray-500 dark:text-slate-400">
                          {call.lead?.company || call.lead?.phone || 'Direct'}
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="flex items-center space-x-1.5">
                          <img
                            src={call.salesperson?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${call.salesperson?.name}`}
                            alt=""
                            className="w-5 h-5 rounded-full object-cover shrink-0"
                          />
                          <span className="font-medium text-[11px]">
                            {call.salesperson?.name || 'Rep'}
                          </span>
                        </div>
                      </td>

                      <td className="p-4 text-gray-600 dark:text-slate-300">
                        <div>{new Date(call.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}</div>
                        <div className="text-[10px] text-gray-400">
                          {new Date(call.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>

                      <td className="p-4 font-mono font-semibold text-gray-700 dark:text-slate-300">
                        {formatDuration(call.duration_seconds)}
                      </td>

                      <td className="p-4">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium border ${
                          call.outcome === 'Converted' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-bold' :
                          call.outcome === 'Interested' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                          call.outcome === 'Demo Requested' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                          call.outcome === 'Not Interested' ? 'bg-slate-500/10 text-slate-400 border-slate-500/20' :
                          'bg-blue-500/10 text-blue-400 border-blue-500/20'
                        }`}>
                          {call.outcome || call.status}
                        </span>
                      </td>

                      <td className="p-4 w-32">
                        {call.analysis?.lead_score ? (
                          <ScoreGauge score={call.analysis.lead_score} size="sm" />
                        ) : (
                          <span className="text-gray-400 text-[11px]">-</span>
                        )}
                      </td>

                      <td className="p-4">
                        {call.analysis?.sentiment ? (
                          <SentimentBadge sentiment={call.analysis.sentiment} />
                        ) : (
                          <span className="text-gray-400 text-[11px]">-</span>
                        )}
                      </td>

                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleOpenAnalysis(call)}
                          className="px-3 py-1.5 rounded-xl bg-indigo-600/15 hover:bg-indigo-600/30 text-indigo-400 border border-indigo-500/30 text-xs font-semibold flex items-center space-x-1 ml-auto transition-all cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                          <span>View AI Intelligence</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI Analysis Drawer Modal */}
      <AIAnalysisModal
        analysisData={selectedAnalysisData}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onOpenScheduleFollowUp={onOpenScheduleFollowUp}
      />
    </div>
  );
};
