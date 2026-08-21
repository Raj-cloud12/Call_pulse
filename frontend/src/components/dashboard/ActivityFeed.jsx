import React from 'react';
import {
  PhoneCall,
  Flame,
  CalendarClock,
  UserCheck,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  Activity as ActivityIcon
} from 'lucide-react';

export const ActivityFeed = ({ activities = [] }) => {
  const getIcon = (type) => {
    switch (type) {
      case 'LEAD_CONVERTED':
        return <Flame className="w-4 h-4 text-emerald-400" />;
      case 'CALL_COMPLETED':
        return <PhoneCall className="w-4 h-4 text-blue-400" />;
      case 'FOLLOWUP_SCHEDULED':
      case 'FOLLOWUP_STATUS_CHANGED':
        return <CalendarClock className="w-4 h-4 text-amber-400" />;
      case 'LEADS_ASSIGNED':
        return <UserCheck className="w-4 h-4 text-purple-400" />;
      case 'LEADS_IMPORTED':
        return <FileSpreadsheet className="w-4 h-4 text-teal-400" />;
      default:
        return <ActivityIcon className="w-4 h-4 text-indigo-400" />;
    }
  };

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900/70 border border-gray-200 dark:border-slate-800/80 p-5 shadow-lg backdrop-blur-md">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <ActivityIcon className="w-4 h-4 text-blue-500" />
          Real-time Sales Activity Feed
        </h4>
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
      </div>

      <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
        {activities.length === 0 ? (
          <div className="py-8 text-center text-gray-400 dark:text-slate-500 text-xs">
            No recent activity recorded
          </div>
        ) : (
          activities.map((act) => (
            <div
              key={act.id}
              className="flex items-start space-x-3 p-3 rounded-2xl bg-gray-50 dark:bg-slate-950/60 border border-gray-100 dark:border-slate-800/60 hover:bg-gray-100 dark:hover:bg-slate-800/40 transition-colors"
            >
              <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shrink-0 mt-0.5">
                {getIcon(act.activity_type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-gray-800 dark:text-slate-200 leading-snug">
                  {act.description}
                </p>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="text-[10px] text-gray-400 dark:text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(act.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {act.user?.name && (
                    <span className="text-[10px] text-indigo-500 dark:text-indigo-400 font-medium">
                      by {act.user.name}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
