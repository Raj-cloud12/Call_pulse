import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { leadsApi, callsApi, followupsApi, analyticsApi } from '../services/api';
import { StatCard } from '../components/common/StatCard';
import { StatusBadge, PriorityBadge } from '../components/common/Badge';
import { ScoreGauge } from '../components/common/ScoreGauge';
import {
  Users,
  PhoneCall,
  CalendarCheck,
  Flame,
  Clock,
  Sparkles,
  ArrowRight,
  Phone,
  CheckCircle2,
  AlertCircle,
  Play
} from 'lucide-react';

export const SalespersonDashboardPage = ({ onStartCall, setCurrentTab }) => {
  const { user } = useAuth();
  const [myLeads, setMyLeads] = useState([]);
  const [myFollowups, setMyFollowups] = useState([]);
  const [myCalls, setMyCalls] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRepData = async () => {
    try {
      setLoading(true);
      const [leadsRes, followupsRes, callsRes] = await Promise.all([
        leadsApi.getLeads({ my_leads_only: true, limit: 50 }),
        followupsApi.getFollowups({ my_only: true, limit: 10 }),
        callsApi.getCalls({ my_calls_only: true, limit: 10 }),
      ]);
      setMyLeads(leadsRes.data);
      setMyFollowups(followupsRes.data);
      setMyCalls(callsRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRepData();
  }, [user]);

  // Compute Rep Metrics
  const totalMyLeads = myLeads.length;
  const connectedCalls = myCalls.filter((c) => c.status === 'CONNECTED' || (c.outcome && !['No Answer', 'Busy', 'Wrong Number'].includes(c.outcome))).length;
  const interestedLeads = myLeads.filter((l) => ['INTERESTED', 'DEMO', 'NEGOTIATION'].includes(l.status)).length;
  const convertedLeads = myLeads.filter((l) => l.status === 'CONVERTED').length;
  const convRate = totalMyLeads > 0 ? Math.round((convertedLeads / totalMyLeads) * 100) : 0;

  const validDurations = myCalls.filter((c) => c.duration_seconds > 0).map((c) => c.duration_seconds);
  const avgSec = validDurations.length > 0 ? Math.floor(validDurations.reduce((a, b) => a + b, 0) / validDurations.length) : 0;
  const avgDuration = `${Math.floor(avgSec / 60).toString().padStart(2, '0')}:${(avgSec % 60).toString().padStart(2, '0')}`;

  const highPriorityQueue = myLeads
    .filter((l) => l.status !== 'CONVERTED')
    .sort((a, b) => (b.lead_score || 0) - (a.lead_score || 0))
    .slice(0, 6);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-blue-900 via-indigo-900 to-purple-900 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl sm:text-2xl font-black">
              Welcome back, {user?.name || 'Sales Representative'}!
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
              Active Dialer
            </span>
          </div>
          <p className="text-xs text-indigo-200 mt-1">
            You have <strong className="text-white">{myFollowups.filter(f => f.status === 'PENDING').length} follow-ups</strong> and <strong className="text-white">{highPriorityQueue.length} high-intent leads</strong> ready to call.
          </p>
        </div>

        {highPriorityQueue.length > 0 && (
          <button
            onClick={() => onStartCall(highPriorityQueue[0])}
            className="px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs flex items-center space-x-2 shadow-lg shadow-emerald-500/25 transition-all transform active:scale-95 cursor-pointer shrink-0"
          >
            <Phone className="w-4 h-4" />
            <span>Call Top Priority Lead ({highPriorityQueue[0]?.name})</span>
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="My Assigned Leads"
          value={totalMyLeads}
          subtitle="In your calling queue"
          icon={Users}
          color="blue"
          onClick={() => setCurrentTab('leads')}
        />
        <StatCard
          title="Connected Calls"
          value={connectedCalls}
          subtitle={`${myCalls.length} total calls logged`}
          icon={PhoneCall}
          color="cyan"
          onClick={() => setCurrentTab('calls')}
        />
        <StatCard
          title="My Conversions"
          value={convertedLeads}
          subtitle={`${convRate}% conversion rate`}
          icon={Flame}
          color="emerald"
        />
        <StatCard
          title="Avg Call Duration"
          value={avgDuration}
          subtitle="Depth of conversation"
          icon={Clock}
          color="purple"
        />
      </div>

      {/* Main Grid: Priority Call Queue & Scheduled Follow-ups */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* High Priority Call Queue (2 cols) */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-white dark:bg-slate-900/70 border border-gray-200 dark:border-slate-800/80 shadow-lg backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                High Priority Calling Queue (AI Scored)
              </h3>
            </div>
            <button
              onClick={() => setCurrentTab('leads')}
              className="text-xs text-blue-500 hover:text-blue-400 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <span>View All ({totalMyLeads})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {highPriorityQueue.length === 0 ? (
              <div className="py-12 text-center text-gray-400 text-xs">No active leads assigned yet</div>
            ) : (
              highPriorityQueue.map((lead) => (
                <div
                  key={lead.id}
                  className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-950/60 border border-gray-200 dark:border-slate-800/80 hover:border-blue-500/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center space-x-2">
                      <h4 className="text-xs font-bold text-gray-900 dark:text-white truncate">
                        {lead.name}
                      </h4>
                      <StatusBadge status={lead.status} />
                      <PriorityBadge priority={lead.priority} />
                    </div>
                    <p className="text-[11px] text-gray-500 dark:text-slate-400">
                      {lead.company || 'Direct'} • {lead.phone} • Source: {lead.source}
                    </p>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="w-28">
                      <ScoreGauge score={lead.lead_score} size="sm" />
                    </div>

                    <button
                      onClick={() => onStartCall(lead)}
                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs flex items-center space-x-1.5 shadow-md shadow-blue-500/20 transition-all transform active:scale-95 cursor-pointer shrink-0"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Dial Now</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Upcoming Follow-ups (1 col) */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/70 border border-gray-200 dark:border-slate-800/80 shadow-lg backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CalendarCheck className="w-4 h-4 text-emerald-500" />
              <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                Upcoming Follow-ups
              </h3>
            </div>
            <button
              onClick={() => setCurrentTab('followups')}
              className="text-xs text-blue-500 hover:text-blue-400 font-semibold cursor-pointer"
            >
              Calendar
            </button>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {myFollowups.length === 0 ? (
              <div className="py-8 text-center text-gray-400 text-xs">No pending follow-ups</div>
            ) : (
              myFollowups.map((fup) => (
                <div
                  key={fup.id}
                  className="p-3.5 rounded-2xl bg-gray-50 dark:bg-slate-950/60 border border-gray-200 dark:border-slate-800/80 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs font-bold text-gray-900 dark:text-white truncate">
                      {fup.lead?.name || 'Customer'}
                    </h5>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      {fup.scheduled_time}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-600 dark:text-slate-300 leading-snug">
                    {fup.reason}
                  </p>
                  <div className="pt-1 flex items-center justify-between text-[10px] text-gray-400">
                    <span>Date: {fup.scheduled_date}</span>
                    {fup.lead && (
                      <button
                        onClick={() => onStartCall(fup.lead)}
                        className="text-blue-500 hover:text-blue-400 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Phone className="w-3 h-3" />
                        <span>Call</span>
                      </button>
                    )}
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
