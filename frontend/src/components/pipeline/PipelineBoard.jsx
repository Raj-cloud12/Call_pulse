import React, { useState } from 'react';
import { StatusBadge, PriorityBadge } from '../common/Badge';
import { ScoreGauge } from '../common/ScoreGauge';
import {
  Phone,
  ArrowRight,
  ArrowLeft,
  Flame,
  User,
  MoreVertical,
  CheckCircle2,
  Calendar
} from 'lucide-react';

export const PipelineBoard = ({
  leads = [],
  onUpdateLeadStatus,
  onStartCall,
  onSelectLead,
}) => {
  const [movingLeadId, setMovingLeadId] = useState(null);

  const stages = [
    { id: 'NEW', label: 'New Inbound', color: 'border-blue-500 bg-blue-500/5', headerBg: 'bg-blue-500/10 text-blue-400' },
    { id: 'ASSIGNED', label: 'Assigned', color: 'border-indigo-500 bg-indigo-500/5', headerBg: 'bg-indigo-500/10 text-indigo-400' },
    { id: 'CALLED', label: 'Called', color: 'border-cyan-500 bg-cyan-500/5', headerBg: 'bg-cyan-500/10 text-cyan-400' },
    { id: 'CONNECTED', label: 'Connected', color: 'border-teal-500 bg-teal-500/5', headerBg: 'bg-teal-500/10 text-teal-400' },
    { id: 'INTERESTED', label: 'Interested', color: 'border-emerald-500 bg-emerald-500/5', headerBg: 'bg-emerald-500/10 text-emerald-400' },
    { id: 'FOLLOW-UP', label: 'Follow-up Due', color: 'border-amber-500 bg-amber-500/5', headerBg: 'bg-amber-500/10 text-amber-400' },
    { id: 'DEMO', label: 'Demo Stage', color: 'border-purple-500 bg-purple-500/5', headerBg: 'bg-purple-500/10 text-purple-400' },
    { id: 'NEGOTIATION', label: 'Negotiation', color: 'border-pink-500 bg-pink-500/5', headerBg: 'bg-pink-500/10 text-pink-400' },
    { id: 'CONVERTED', label: 'Converted Won', color: 'border-emerald-400 bg-emerald-600/10', headerBg: 'bg-emerald-500/20 text-emerald-300' },
  ];

  const handleStageChange = async (leadId, newStage) => {
    try {
      setMovingLeadId(leadId);
      await onUpdateLeadStatus(leadId, newStage);
    } finally {
      setMovingLeadId(null);
    }
  };

  return (
    <div className="flex gap-4 overflow-x-auto pb-6 pt-2 select-none min-h-[70vh]">
      {stages.map((stage, sIdx) => {
        const stageLeads = leads.filter((l) => (l.status || 'NEW').toUpperCase() === stage.id);

        return (
          <div
            key={stage.id}
            className={`w-72 shrink-0 rounded-3xl border ${stage.color} bg-white dark:bg-slate-900/60 backdrop-blur-md flex flex-col shadow-lg overflow-hidden`}
          >
            {/* Column Header */}
            <div className={`p-3.5 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between ${stage.headerBg}`}>
              <div className="flex items-center space-x-2">
                <h4 className="font-bold text-xs uppercase tracking-wider">{stage.label}</h4>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-white/20 dark:bg-slate-800 text-xs font-bold">
                {stageLeads.length}
              </span>
            </div>

            {/* Cards Column */}
            <div className="p-3 flex-1 overflow-y-auto space-y-3 max-h-[calc(100vh-280px)]">
              {stageLeads.length === 0 ? (
                <div className="py-12 text-center text-gray-400 dark:text-slate-500 text-xs italic">
                  No leads in this stage
                </div>
              ) : (
                stageLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="p-3.5 rounded-2xl bg-gray-50 dark:bg-slate-950/80 border border-gray-200 dark:border-slate-800/90 shadow-sm hover:shadow-md hover:border-blue-500/40 transition-all space-y-2.5 group"
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div className="min-w-0 flex-1">
                        <h5
                          onClick={() => onSelectLead && onSelectLead(lead)}
                          className="text-xs font-bold text-gray-900 dark:text-white truncate hover:text-blue-500 cursor-pointer"
                        >
                          {lead.name}
                        </h5>
                        <p className="text-[11px] text-gray-500 dark:text-slate-400 truncate">
                          {lead.company || 'Direct Contact'}
                        </p>
                      </div>
                      <PriorityBadge priority={lead.priority} />
                    </div>

                    {/* Score Bar */}
                    <ScoreGauge score={lead.lead_score} size="sm" />

                    {/* Rep info & Quick Call */}
                    <div className="pt-2 border-t border-gray-200 dark:border-slate-800/80 flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-1.5 min-w-0">
                        <img
                          src={lead.assigned_salesperson?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${lead.assigned_salesperson?.name || 'Rep'}`}
                          alt="rep"
                          className="w-5 h-5 rounded-full object-cover shrink-0"
                        />
                        <span className="text-[10px] text-gray-600 dark:text-slate-400 truncate">
                          {lead.assigned_salesperson?.name?.split(' ')[0] || 'Unassigned'}
                        </span>
                      </div>

                      <button
                        onClick={() => onStartCall(lead)}
                        className="px-2 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold flex items-center space-x-1 shadow-xs cursor-pointer active:scale-95 transition-all"
                        title="Start simulated call"
                      >
                        <Phone className="w-3 h-3" />
                        <span>Call</span>
                      </button>
                    </div>

                    {/* Move stage controls */}
                    <div className="flex items-center justify-between pt-1 text-[10px] text-gray-400 dark:text-slate-400">
                      {sIdx > 0 ? (
                        <button
                          onClick={() => handleStageChange(lead.id, stages[sIdx - 1].id)}
                          className="hover:text-blue-400 flex items-center space-x-0.5 cursor-pointer p-0.5"
                          title={`Move to ${stages[sIdx - 1].label}`}
                        >
                          <ArrowLeft className="w-3 h-3" />
                          <span>Prev</span>
                        </button>
                      ) : <span />}

                      {sIdx < stages.length - 1 && (
                        <button
                          onClick={() => handleStageChange(lead.id, stages[sIdx + 1].id)}
                          className="hover:text-emerald-400 font-semibold flex items-center space-x-0.5 cursor-pointer p-0.5"
                          title={`Move to ${stages[sIdx + 1].label}`}
                        >
                          <span>Next</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
