import React, { useState, useEffect } from 'react';
import { analyticsApi, activitiesApi, leadsApi } from '../services/api';
import { StatCard } from '../components/common/StatCard';
import { StatusBadge, PriorityBadge } from '../components/common/Badge';
import { ScoreGauge } from '../components/common/ScoreGauge';
import { AIInsightsCard } from '../components/dashboard/AIInsightsCard';
import { ActivityFeed } from '../components/dashboard/ActivityFeed';
import {
  Users,
  PhoneCall,
  PhoneForwarded,
  CalendarClock,
  ThumbsUp,
  Flame,
  Percent,
  Clock,
  Sparkles,
  TrendingUp,
  BarChart3,
  PieChart as PieIcon,
  ArrowRight,
  RefreshCw,
  Phone
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend
} from 'recharts';

import { useAuth } from '../context/AuthContext';

export const ManagerDashboardPage = ({ onStartCall, setCurrentTab }) => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [insights, setInsights] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const [dashRes, aiRes, actRes] = await Promise.all([
        analyticsApi.getDashboard(),
        analyticsApi.getAiInsights(),
        activitiesApi.getActivities(20),
      ]);
      setDashboardData(dashRes.data);
      setInsights(aiRes.data);
      setActivities(actRes.data);
    } catch (e) {
      console.error('Failed to load dashboard data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [user]);

  const COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899', '#64748b', '#ef4444'];

  if (loading && !dashboardData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
        <p className="text-sm font-semibold text-gray-500 dark:text-slate-400">Loading Manager Sales Intelligence...</p>
      </div>
    );
  }

  const summary = dashboardData?.summary || {};
  const dailyCalls = dashboardData?.daily_calls || [];
  const outcomeDist = dashboardData?.call_outcome_distribution || [];
  const funnelData = dashboardData?.funnel_data || [];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Welcome Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-gray-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight">
            Sales Performance Overview
          </h1>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            Real-time dialer tracking, AI conversation scoring & conversion pipeline
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={fetchDashboard}
            className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 text-xs font-semibold text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 flex items-center space-x-1.5 transition-colors cursor-pointer shadow-xs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Live Data</span>
          </button>
        </div>
      </div>

      {/* KPI Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Leads"
          value={summary.total_leads || 0}
          subtitle="Managed in system"
          icon={Users}
          color="blue"
          trend="+18% this month"
          onClick={() => setCurrentTab('leads')}
        />
        <StatCard
          title="Calls Logged"
          value={summary.total_calls || 0}
          subtitle={`${summary.calls_today || 0} calls today`}
          icon={PhoneCall}
          color="cyan"
          trend={`${summary.connected_calls || 0} connected`}
          onClick={() => setCurrentTab('calls')}
        />
        <StatCard
          title="Conversion Rate"
          value={`${summary.conversion_rate || 0}%`}
          subtitle={`${summary.converted_leads || 0} converted customers`}
          icon={Percent}
          color="emerald"
          trend="Top quartile"
          onClick={() => setCurrentTab('pipeline')}
        />
        <StatCard
          title="Avg Call Duration"
          value={summary.avg_call_duration || '00:00'}
          subtitle="Per connected call"
          icon={Clock}
          color="purple"
          trend="Optimal depth"
        />
      </div>

      {/* Second Row KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/80 border border-gray-200 dark:border-slate-800/80 shadow-md">
          <p className="text-[11px] font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Connected Calls</p>
          <p className="text-xl font-black text-emerald-500 mt-1">{summary.connected_calls || 0}</p>
          <span className="text-[10px] text-gray-400">vs {summary.missed_calls || 0} missed/busy</span>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/80 border border-gray-200 dark:border-slate-800/80 shadow-md">
          <p className="text-[11px] font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Interested Leads</p>
          <p className="text-xl font-black text-blue-500 mt-1">{summary.interested_leads || 0}</p>
          <span className="text-[10px] text-gray-400">High buying intent</span>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/80 border border-gray-200 dark:border-slate-800/80 shadow-md">
          <p className="text-[11px] font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Follow-ups Due Today</p>
          <p className="text-xl font-black text-amber-500 mt-1">{summary.followups_due || 0}</p>
          <span className="text-[10px] text-rose-500 font-semibold">{summary.followups_overdue || 0} overdue</span>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/80 border border-gray-200 dark:border-slate-800/80 shadow-md">
          <p className="text-[11px] font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Avg Lead Score</p>
          <p className="text-xl font-black text-purple-500 mt-1">{summary.avg_lead_score || 0}/100</p>
          <span className="text-[10px] text-gray-400">AI composite metric</span>
        </div>
      </div>

      {/* AI Insights Strategic Card */}
      <AIInsightsCard
        insights={insights}
        onNavigateToInsights={() => setCurrentTab('ai-insights')}
        onStartCall={onStartCall}
      />

      {/* Interactive Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Calls Volume Trend Chart */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900/70 border border-gray-200 dark:border-slate-800/80 shadow-lg backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-500" />
              Daily Calling Volume & Connected Rate
            </h4>
            <span className="text-[11px] text-gray-400">Past 7 Days</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyCalls}>
                <defs>
                  <linearGradient id="callsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="connectedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px', color: '#fff' }}
                />
                <Area type="monotone" dataKey="calls" name="Total Calls" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#callsGrad)" />
                <Area type="monotone" dataKey="connected" name="Connected" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#connectedGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Call Outcomes Donut Chart */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900/70 border border-gray-200 dark:border-slate-800/80 shadow-lg backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-purple-500" />
              Call Outcome Breakdown
            </h4>
            <span className="text-[11px] text-gray-400">All Logged Calls</span>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={outcomeDist}
                  dataKey="count"
                  nameKey="outcome"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                >
                  {outcomeDist.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px', color: '#fff' }}
                />
                <Legend iconSize={8} wrapperStyle={{ fontSize: '11px', bottom: 0 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Section: Conversion Funnel & Real-time Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Conversion Funnel (2 Cols) */}
        <div className="lg:col-span-2 p-5 rounded-3xl bg-white dark:bg-slate-900/70 border border-gray-200 dark:border-slate-800/80 shadow-lg backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-500" />
              Sales Conversion Pipeline Funnel
            </h4>
            <button
              onClick={() => setCurrentTab('pipeline')}
              className="text-xs text-blue-500 hover:text-blue-400 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <span>View Pipeline Board</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3 pt-2">
            {funnelData.map((item, idx) => {
              const maxVal = funnelData[0]?.count || 1;
              const pct = Math.round((item.count / maxVal) * 100);

              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-gray-700 dark:text-slate-300">{item.stage}</span>
                    <span className="text-gray-900 dark:text-white">{item.count} leads ({pct}%)</span>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden p-0.5">
                    <div
                      className="h-full rounded-full transition-all duration-700 shadow-xs"
                      style={{ width: `${Math.max(5, pct)}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Real-time Activity Feed (1 Col) */}
        <div className="lg:col-span-1">
          <ActivityFeed activities={activities} />
        </div>
      </div>
    </div>
  );
};
