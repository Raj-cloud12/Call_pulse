import React from 'react';

export const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendPositive = true,
  color = 'blue',
  onClick,
}) => {
  const colorSchemes = {
    blue: {
      bg: 'from-blue-500/10 to-indigo-500/5',
      border: 'border-blue-500/20 hover:border-blue-500/40',
      iconBg: 'bg-blue-500/20 text-blue-400',
      glow: 'group-hover:shadow-blue-500/10',
    },
    emerald: {
      bg: 'from-emerald-500/10 to-teal-500/5',
      border: 'border-emerald-500/20 hover:border-emerald-500/40',
      iconBg: 'bg-emerald-500/20 text-emerald-400',
      glow: 'group-hover:shadow-emerald-500/10',
    },
    purple: {
      bg: 'from-purple-500/10 to-pink-500/5',
      border: 'border-purple-500/20 hover:border-purple-500/40',
      iconBg: 'bg-purple-500/20 text-purple-400',
      glow: 'group-hover:shadow-purple-500/10',
    },
    amber: {
      bg: 'from-amber-500/10 to-orange-500/5',
      border: 'border-amber-500/20 hover:border-amber-500/40',
      iconBg: 'bg-amber-500/20 text-amber-400',
      glow: 'group-hover:shadow-amber-500/10',
    },
    rose: {
      bg: 'from-rose-500/10 to-red-500/5',
      border: 'border-rose-500/20 hover:border-rose-500/40',
      iconBg: 'bg-rose-500/20 text-rose-400',
      glow: 'group-hover:shadow-rose-500/10',
    },
    cyan: {
      bg: 'from-cyan-500/10 to-blue-500/5',
      border: 'border-cyan-500/20 hover:border-cyan-500/40',
      iconBg: 'bg-cyan-500/20 text-cyan-400',
      glow: 'group-hover:shadow-cyan-500/10',
    },
  };

  const scheme = colorSchemes[color] || colorSchemes.blue;

  return (
    <div
      onClick={onClick}
      className={`group relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br ${scheme.bg} dark:bg-gray-900/60 bg-white border ${scheme.border} backdrop-blur-md shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${scheme.glow} ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            {title}
          </p>
          <h3 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            {value}
          </h3>
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl ${scheme.iconBg} shadow-inner transition-transform group-hover:scale-110 duration-300`}>
            <Icon className="w-5 h-5 lg:w-6 lg:h-6" />
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="mt-3 flex items-center justify-between text-xs pt-2 border-t border-gray-100 dark:border-gray-800/80">
          {subtitle && (
            <span className="text-gray-500 dark:text-gray-400 font-medium">
              {subtitle}
            </span>
          )}
          {trend && (
            <span
              className={`font-semibold flex items-center ${
                trendPositive
                  ? 'text-emerald-500 dark:text-emerald-400'
                  : 'text-rose-500 dark:text-rose-400'
              }`}
            >
              {trendPositive ? '↑ ' : '↓ '}
              {trend}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
