import React, { useState, useEffect } from 'react';
import { analyticsApi } from '../services/api';
import { Award, Trophy, TrendingUp, PhoneCall, CheckCircle, Clock, Percent, Users, RefreshCw } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';

export const PerformancePage = () => {
  const [metrics, setMetrics] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPerformance = async () => {
    try {
      setLoading(true);
      const res = await analyticsApi.getSalespeople();
      setMetrics(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPerformance();
  }, []);

  const chartData = metrics.map((m) => ({
    name: m.name.split(' ')[0],
    Calls: m.total_calls,
    Connected: m.connected_calls,
    Conversions: m.conversions,
    ConvRate: m.conversion_rate,
  }));

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
            <Award className="w-6 h-6 text-yellow-500" />
            Sales Team Performance Leaderboard
          </h1>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            Rep calling productivity, deal closure conversion rates, and conversation depth benchmarks
          </p>
        </div>

        <button
          onClick={fetchPerformance}
          className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Top 3 Podium Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {metrics.slice(0, 3).map((rep, idx) => {
          const medals = ['🥇 1st Place Closer', '🥈 2nd Place Closer', '🥉 3rd Place Closer'];
          const borders = ['border-yellow-500/40 bg-yellow-500/5', 'border-slate-400/40 bg-slate-400/5', 'border-amber-600/40 bg-amber-600/5'];

          return (
            <div
              key={rep.user_id}
              className={`p-5 rounded-3xl border shadow-xl backdrop-blur-md space-y-4 ${borders[idx] || 'border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900'}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-yellow-500 dark:text-yellow-400">
                  {medals[idx]}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-bold border border-emerald-500/30">
                  {rep.conversion_rate}% Conv
                </span>
              </div>

              <div className="flex items-center space-x-3">
                <img
                  src={rep.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${rep.name}`}
                  alt={rep.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-yellow-400/40 shadow-md"
                />
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">{rep.name}</h4>
                  <p className="text-[11px] text-gray-500 dark:text-slate-400">{rep.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-200 dark:border-slate-800 text-center">
                <div>
                  <span className="text-[10px] text-gray-400 uppercase font-semibold block">Calls</span>
                  <strong className="text-sm font-bold text-gray-900 dark:text-white">{rep.total_calls}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 uppercase font-semibold block">Won</span>
                  <strong className="text-sm font-bold text-emerald-500">{rep.conversions}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 uppercase font-semibold block">Avg Dur</span>
                  <strong className="text-sm font-bold text-purple-500">{rep.avg_duration_formatted}</strong>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Comparison Chart */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/70 border border-gray-200 dark:border-slate-800/80 shadow-lg backdrop-blur-md space-y-4">
        <h4 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-blue-500" />
          Representative Activity & Conversion Comparison
        </h4>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
              <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px', color: '#fff' }}
              />
              <Legend iconSize={8} wrapperStyle={{ fontSize: '11px', bottom: 0 }} />
              <Bar dataKey="Calls" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Connected" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Conversions" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Full Leaderboard Table */}
      <div className="rounded-3xl bg-white dark:bg-slate-900/70 border border-gray-200 dark:border-slate-800/80 shadow-lg overflow-hidden backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 dark:bg-slate-950 text-gray-500 dark:text-slate-400 uppercase tracking-wider font-semibold border-b border-gray-200 dark:border-slate-800">
              <tr>
                <th className="p-4">Rank & Salesperson</th>
                <th className="p-4">Assigned Leads</th>
                <th className="p-4">Total Calls</th>
                <th className="p-4">Connected</th>
                <th className="p-4">Interested</th>
                <th className="p-4">Follow-ups</th>
                <th className="p-4">Conversions</th>
                <th className="p-4">Conv Rate</th>
                <th className="p-4">Avg Call Duration</th>
                <th className="p-4 text-right">Avg Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60 text-gray-800 dark:text-slate-200">
              {metrics.map((rep, idx) => (
                <tr key={rep.user_id} className="hover:bg-blue-50/40 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center space-x-3">
                      <span className="w-6 text-center font-bold text-gray-400">#{idx + 1}</span>
                      <img
                        src={rep.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${rep.name}`}
                        alt=""
                        className="w-8 h-8 rounded-full object-cover border border-indigo-400/30 shrink-0"
                      />
                      <div>
                        <div className="font-bold text-gray-900 dark:text-white">{rep.name}</div>
                        <div className="text-[10px] text-gray-400">{rep.email}</div>
                      </div>
                    </div>
                  </td>

                  <td className="p-4 font-semibold">{rep.assigned_leads}</td>
                  <td className="p-4 font-semibold">{rep.total_calls}</td>
                  <td className="p-4 text-emerald-500 font-semibold">{rep.connected_calls}</td>
                  <td className="p-4 text-blue-500 font-semibold">{rep.interested_leads}</td>
                  <td className="p-4">{rep.followups_count}</td>
                  <td className="p-4 font-bold text-emerald-500">{rep.conversions}</td>
                  <td className="p-4 font-bold text-purple-400">{rep.conversion_rate}%</td>
                  <td className="p-4 font-mono">{rep.avg_duration_formatted}</td>
                  <td className="p-4 text-right font-bold text-indigo-400">{rep.avg_lead_score}/100</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
