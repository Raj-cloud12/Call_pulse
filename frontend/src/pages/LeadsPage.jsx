import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { leadsApi, authApi } from '../services/api';
import { StatusBadge, PriorityBadge } from '../components/common/Badge';
import { ScoreGauge } from '../components/common/ScoreGauge';
import { LeadModal } from '../components/leads/LeadModal';
import { LeadAssignModal } from '../components/leads/LeadAssignModal';
import { CSVImportModal } from '../components/leads/CSVImportModal';
import {
  Users,
  Search,
  Filter,
  Plus,
  Upload,
  Download,
  Phone,
  Edit2,
  Trash2,
  CheckSquare,
  Square,
  Sparkles,
  ArrowUpDown,
  RefreshCw
} from 'lucide-react';

export const LeadsPage = ({ onStartCall }) => {
  const { user, isManager } = useAuth();
  const [leads, setLeads] = useState([]);
  const [salespeople, setSalespeople] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [salespersonFilter, setSalespersonFilter] = useState('');
  const [myLeadsOnly, setMyLeadsOnly] = useState(!isManager);

  // Selection for bulk actions
  const [selectedLeadIds, setSelectedLeadIds] = useState([]);

  // Modals state
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [currentLeadToEdit, setCurrentLeadToEdit] = useState(null);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const params = {
        search: search || undefined,
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
        priority: priorityFilter !== 'ALL' ? priorityFilter : undefined,
        assigned_to_id: salespersonFilter || undefined,
        my_leads_only: myLeadsOnly,
        limit: 250,
      };
      const [leadsRes, repsRes] = await Promise.all([
        leadsApi.getLeads(params),
        authApi.getSalespeople(),
      ]);
      setLeads(leadsRes.data);
      setSalespeople(repsRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [search, statusFilter, priorityFilter, salespersonFilter, myLeadsOnly]);

  const toggleSelectAll = () => {
    if (selectedLeadIds.length === leads.length) {
      setSelectedLeadIds([]);
    } else {
      setSelectedLeadIds(leads.map((l) => l.id));
    }
  };

  const toggleSelectLead = (id) => {
    setSelectedLeadIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteLead = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete lead "${name}"?`)) return;
    try {
      await leadsApi.deleteLead(id);
      fetchLeads();
      setSelectedLeadIds((prev) => prev.filter((i) => i !== id));
    } catch (e) {
      console.error(e);
      alert('Error deleting lead');
    }
  };

  const handleExportCsv = async () => {
    try {
      const response = await leadsApi.exportCsv();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'callpulse_leads_export.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (e) {
      console.error(e);
      alert('Failed to export CSV');
    }
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Top Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-gray-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-500" />
            Lead Management Center
          </h1>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            {leads.length} leads listed • {selectedLeadIds.length} selected for batch actions
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {selectedLeadIds.length > 0 && isManager && (
            <button
              onClick={() => setIsAssignOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center space-x-1.5 shadow-md shadow-indigo-500/20 transition-all cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Assign Selected ({selectedLeadIds.length})</span>
            </button>
          )}

          {isManager && (
            <button
              onClick={() => setIsImportOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center space-x-1.5 shadow-md shadow-emerald-500/20 transition-all cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import CSV</span>
            </button>
          )}

          <button
            onClick={handleExportCsv}
            className="px-3 py-2 rounded-xl bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 text-xs font-semibold hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors flex items-center space-x-1 cursor-pointer"
            title="Download CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>

          <button
            onClick={() => {
              setCurrentLeadToEdit(null);
              setIsAddEditOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center space-x-1.5 shadow-md shadow-blue-500/25 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Lead</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/70 border border-gray-200 dark:border-slate-800/80 shadow-md backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, email, or company..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 text-xs text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 text-gray-700 dark:text-slate-300 focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="NEW">NEW</option>
            <option value="ASSIGNED">ASSIGNED</option>
            <option value="CALLED">CALLED</option>
            <option value="CONNECTED">CONNECTED</option>
            <option value="INTERESTED">INTERESTED</option>
            <option value="FOLLOW-UP">FOLLOW-UP</option>
            <option value="DEMO">DEMO</option>
            <option value="NEGOTIATION">NEGOTIATION</option>
            <option value="CONVERTED">CONVERTED</option>
            <option value="NOT INTERESTED">NOT INTERESTED</option>
          </select>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 text-gray-700 dark:text-slate-300 focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            <option value="ALL">All Priorities</option>
            <option value="HIGH">🔥 High Priority</option>
            <option value="MEDIUM">Medium Priority</option>
            <option value="LOW">Low Priority</option>
          </select>

          {/* Salesperson Filter (Manager Only) */}
          {isManager && (
            <select
              value={salespersonFilter}
              onChange={(e) => setSalespersonFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 text-gray-700 dark:text-slate-300 focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="">All Salespeople</option>
              {salespeople.map((rep) => (
                <option key={rep.id} value={rep.id}>
                  {rep.name}
                </option>
              ))}
            </select>
          )}

          <button
            onClick={fetchLeads}
            className="p-2 rounded-xl bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-400 hover:text-blue-500 transition-colors cursor-pointer"
            title="Refresh Leads"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Leads Table */}
      <div className="rounded-3xl bg-white dark:bg-slate-900/70 border border-gray-200 dark:border-slate-800/80 shadow-lg overflow-hidden backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 dark:bg-slate-950 text-gray-500 dark:text-slate-400 uppercase tracking-wider font-semibold border-b border-gray-200 dark:border-slate-800">
              <tr>
                <th className="p-4 w-10">
                  <button onClick={toggleSelectAll} className="cursor-pointer text-gray-500 hover:text-blue-500">
                    {selectedLeadIds.length === leads.length && leads.length > 0 ? (
                      <CheckSquare className="w-4 h-4 text-blue-500" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                </th>
                <th className="p-4">Customer & Company</th>
                <th className="p-4">Phone / Email</th>
                <th className="p-4">Status</th>
                <th className="p-4">Priority</th>
                <th className="p-4">AI Score</th>
                <th className="p-4">Assigned To</th>
                <th className="p-4">Source</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60 text-gray-800 dark:text-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={9} className="p-12 text-center text-gray-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-500" />
                    Loading leads...
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-12 text-center text-gray-400">
                    No leads found matching your criteria.
                  </td>
                </tr>
              ) : (
                leads.map((lead) => {
                  const isSelected = selectedLeadIds.includes(lead.id);

                  return (
                    <tr
                      key={lead.id}
                      className={`hover:bg-blue-50/40 dark:hover:bg-slate-800/40 transition-colors ${
                        isSelected ? 'bg-blue-50/70 dark:bg-blue-950/30' : ''
                      }`}
                    >
                      <td className="p-4">
                        <button
                          onClick={() => toggleSelectLead(lead.id)}
                          className="cursor-pointer text-gray-400 hover:text-blue-500"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-blue-500" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </td>

                      <td className="p-4">
                        <div className="font-bold text-gray-900 dark:text-white">{lead.name}</div>
                        <div className="text-[11px] text-gray-500 dark:text-slate-400">
                          {lead.company || 'Direct'}
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="font-medium text-gray-800 dark:text-slate-300">{lead.phone}</div>
                        <div className="text-[11px] text-gray-400 truncate max-w-[140px]">{lead.email || '-'}</div>
                      </td>

                      <td className="p-4">
                        <StatusBadge status={lead.status} />
                      </td>

                      <td className="p-4">
                        <PriorityBadge priority={lead.priority} />
                      </td>

                      <td className="p-4 w-36">
                        <ScoreGauge score={lead.lead_score} size="sm" />
                      </td>

                      <td className="p-4">
                        {lead.assigned_salesperson ? (
                          <div className="flex items-center space-x-1.5">
                            <img
                              src={lead.assigned_salesperson.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${lead.assigned_salesperson.name}`}
                              alt=""
                              className="w-5 h-5 rounded-full object-cover shrink-0"
                            />
                            <span className="truncate max-w-[90px] font-medium text-[11px]">
                              {lead.assigned_salesperson.name}
                            </span>
                          </div>
                        ) : (
                          <span className="text-gray-400 italic text-[11px]">Unassigned</span>
                        )}
                      </td>

                      <td className="p-4 text-[11px] text-gray-500 dark:text-slate-400">
                        {lead.source}
                      </td>

                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => onStartCall(lead)}
                            className="px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center space-x-1 shadow-xs transition-all cursor-pointer"
                            title="Start simulated phone call"
                          >
                            <Phone className="w-3 h-3" />
                            <span>Call</span>
                          </button>

                          <button
                            onClick={() => {
                              setCurrentLeadToEdit(lead);
                              setIsAddEditOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-blue-500 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            title="Edit lead"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleDeleteLead(lead.id, lead.name)}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-rose-500 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            title="Delete lead"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <LeadModal
        lead={currentLeadToEdit}
        isOpen={isAddEditOpen}
        onClose={() => setIsAddEditOpen(false)}
        onSaved={fetchLeads}
      />

      <LeadAssignModal
        selectedLeadIds={selectedLeadIds}
        isOpen={isAssignOpen}
        onClose={() => setIsAssignOpen(false)}
        onAssigned={() => {
          setSelectedLeadIds([]);
          fetchLeads();
        }}
      />

      <CSVImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImportSuccess={fetchLeads}
      />
    </div>
  );
};
