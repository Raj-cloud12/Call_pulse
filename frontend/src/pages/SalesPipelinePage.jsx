import React, { useState, useEffect } from 'react';
import { leadsApi } from '../services/api';
import { PipelineBoard } from '../components/pipeline/PipelineBoard';
import { KanbanSquare, Sparkles, RefreshCw, Plus } from 'lucide-react';
import { LeadModal } from '../components/leads/LeadModal';

export const SalesPipelinePage = ({ onStartCall }) => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const res = await leadsApi.getLeads({ limit: 300 });
      setLeads(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleUpdateStatus = async (leadId, newStatus) => {
    try {
      // Optimistic update
      setLeads((prev) =>
        prev.map((l) => (l.id === leadId ? { ...l, status: newStatus } : l))
      );
      await leadsApi.updateLead(leadId, { status: newStatus });
    } catch (e) {
      console.error(e);
      fetchLeads();
    }
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
            <KanbanSquare className="w-6 h-6 text-indigo-500" />
            Visual Sales Pipeline
          </h1>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            Track deal progression across 9 revenue stages • Drag / advance stages with 1-click
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={fetchLeads}
            className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Refresh Pipeline"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsAddOpen(true)}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center space-x-1.5 shadow-md shadow-blue-500/25 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Deal</span>
          </button>
        </div>
      </div>

      {/* Kanban Board */}
      <PipelineBoard
        leads={leads}
        onUpdateLeadStatus={handleUpdateStatus}
        onStartCall={onStartCall}
      />

      <LeadModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSaved={fetchLeads}
      />
    </div>
  );
};
