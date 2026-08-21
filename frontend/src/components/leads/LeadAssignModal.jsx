import React, { useState, useEffect } from 'react';
import { leadsApi, authApi, analyticsApi } from '../../services/api';
import { Users, CheckCircle, ArrowRight, Shield, Award, X } from 'lucide-react';

export const LeadAssignModal = ({
  selectedLeadIds = [],
  isOpen,
  onClose,
  onAssigned,
}) => {
  const [salespeople, setSalespeople] = useState([]);
  const [selectedRepId, setSelectedRepId] = useState('');
  const [repStats, setRepStats] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadRepsAndStats = async () => {
      try {
        const [repsRes, statsRes] = await Promise.all([
          authApi.getSalespeople(),
          analyticsApi.getSalespeople(),
        ]);
        setSalespeople(repsRes.data);
        if (repsRes.data.length > 0 && !selectedRepId) {
          setSelectedRepId(repsRes.data[0].id);
        }

        const map = {};
        statsRes.data.forEach((s) => {
          map[s.user_id] = s;
        });
        setRepStats(map);
      } catch (e) {
        console.error(e);
      }
    };
    if (isOpen) loadRepsAndStats();
  }, [isOpen]);

  const handleAssign = async () => {
    if (!selectedRepId || selectedLeadIds.length === 0) return;

    try {
      setIsSubmitting(true);
      await leadsApi.assignLeads(selectedLeadIds, Number(selectedRepId));
      onAssigned();
      onClose();
    } catch (err) {
      console.error(err);
      alert('Error assigning leads. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden text-gray-900 dark:text-white flex flex-col">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-slate-900 dark:via-indigo-950 dark:to-slate-900 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between text-white">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-white/15 backdrop-blur-xs">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Assign Selected Leads</h3>
              <p className="text-xs text-indigo-100 dark:text-slate-400">
                Distribute <strong>{selectedLeadIds.length} leads</strong> across sales representatives
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Rep Selection List */}
        <div className="p-6 space-y-3 max-h-80 overflow-y-auto">
          <label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-slate-400 block mb-1">
            Choose Target Salesperson
          </label>

          {salespeople.map((rep) => {
            const isSelected = String(selectedRepId) === String(rep.id);
            const stats = repStats[rep.id];

            return (
              <div
                key={rep.id}
                onClick={() => setSelectedRepId(rep.id)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-500/10 dark:bg-indigo-950/40 ring-2 ring-indigo-500/40'
                    : 'border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950/40 hover:bg-gray-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <img
                    src={rep.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${rep.name}`}
                    alt={rep.name}
                    className="w-10 h-10 rounded-full object-cover border border-indigo-400/30"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                      {rep.name}
                      {stats && stats.conversion_rate > 20 && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] bg-emerald-500/20 text-emerald-400 font-normal">
                          Top Closer
                        </span>
                      )}
                    </h4>
                    <p className="text-[11px] text-gray-500 dark:text-slate-400">{rep.email}</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs font-semibold text-gray-700 dark:text-slate-200 block">
                    {stats ? `${stats.assigned_leads} Assigned` : 'Active'}
                  </span>
                  <span className="text-[10px] text-gray-400 dark:text-slate-400">
                    {stats ? `${stats.conversion_rate}% Conv Rate` : 'Rep'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-6 bg-gray-50 dark:bg-slate-950 border-t border-gray-200 dark:border-slate-800 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-slate-700 text-xs font-semibold text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleAssign}
            disabled={isSubmitting || selectedLeadIds.length === 0}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center space-x-2 shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
          >
            <CheckCircle className="w-4 h-4" />
            <span>{isSubmitting ? 'Assigning Leads...' : `Confirm Assign (${selectedLeadIds.length})`}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
