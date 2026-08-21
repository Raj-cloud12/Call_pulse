import React, { useState, useEffect } from 'react';
import { analyticsApi, leadsApi } from '../services/api';
import { BarChart3, Download, TrendingUp, Users, Calendar, RefreshCw, FileText } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export const ReportsPage = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [repsData, setRepsData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const [dashRes, repsRes] = await Promise.all([
        analyticsApi.getDashboard(),
        analyticsApi.getSalespeople(),
      ]);
      setDashboardData(dashRes.data);
      setRepsData(repsRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleExportCsv = async () => {
    try {
      const response = await leadsApi.exportCsv();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'callpulse_full_report.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (e) {
      console.error(e);
      alert('Failed to export CSV');
    }
  };

  const COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899', '#64748b'];

  const sourceData = dashboardData?.source_performance || [];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-blue-500" />
            Executive Reports & Analytics
          </h1>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            Export operational call logs, conversion ROI by lead acquisition channel, and team productivity
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportCsv}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center space-x-1.5 shadow-md shadow-blue-500/25 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV Dataset</span>
          </button>
        </div>
      </div>

      {/* Lead Source Performance Table & Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Source Breakdown Table */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/70 border border-gray-200 dark:border-slate-800/80 shadow-lg backdrop-blur-md space-y-4">
          <h4 className="text-sm font-bold text-gray-900 dark:text-white">
            Lead Source Acquisition & Conversion ROI
          </h4>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 dark:bg-slate-950 text-gray-500 dark:text-slate-400 uppercase font-semibold">
                <tr>
                  <th className="p-3">Source Channel</th>
                  <th className="p-3">Total Leads</th>
                  <th className="p-3">Converted</th>
                  <th className="p-3 text-right">Win Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800 text-gray-800 dark:text-slate-200">
                {sourceData.map((src, i) => {
                  const rate = src.total > 0 ? Math.round((src.converted / src.total) * 100) : 0;
                  return (
                    <tr key={i} className="hover:bg-blue-50/40 dark:hover:bg-slate-800/40">
                      <td className="p-3 font-bold">{src.source}</td>
                      <td className="p-3">{src.total}</td>
                      <td className="p-3 font-semibold text-emerald-500">{src.converted}</td>
                      <td className="p-3 text-right font-bold text-purple-400">{rate}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Rep Productivity Comparison */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/70 border border-gray-200 dark:border-slate-800/80 shadow-lg backdrop-blur-md space-y-4">
          <h4 className="text-sm font-bold text-gray-900 dark:text-white">
            Rep Call Volume vs Connected Calls
          </h4>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={repsData.map(r => ({ name: r.name.split(' ')[0], Total: r.total_calls, Connected: r.connected_calls }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px', color: '#fff' }} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: '11px', bottom: 0 }} />
                <Bar dataKey="Total" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Connected" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
