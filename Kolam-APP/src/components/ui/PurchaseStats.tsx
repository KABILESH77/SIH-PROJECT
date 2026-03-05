import React from 'react';
import { Flame, Sparkles, Star, GraduationCap, Calendar, TrendingUp } from 'lucide-react';
import { cn } from './utils';

interface PurchaseStatsProps {
  className?: string;
  userName?: string;
}

const PurchaseStats: React.FC<PurchaseStatsProps> = ({ className, userName = 'Mithun' }) => {
  const stats = {
    name: userName,
    streak: 1,
    patternsLearned: 5,
    level: 'Beginner',
    purchasedCourses: 1,
    purchasedOn: 'Yesterday',
    progressPercent: 20,
  };

  const rows = [
    {
      icon: <Flame className="w-4 h-4 text-slate-500" />,
      label: 'Streak',
      value: `🔥 ${stats.streak} Day Active`,
    },
    {
      icon: <Sparkles className="w-4 h-4 text-slate-500" />,
      label: 'Patterns Learned',
      value: `🌀 ${stats.patternsLearned} Patterns`,
    },
    {
      icon: <Star className="w-4 h-4 text-slate-500" />,
      label: 'Level',
      value: `⭐ ${stats.level}`,
    },
    {
      icon: <GraduationCap className="w-4 h-4 text-slate-500" />,
      label: 'Purchased Courses Count',
      value: `🎓 ${stats.purchasedCourses} Course Purchased`,
    },
    {
      icon: <Calendar className="w-4 h-4 text-slate-500" />,
      label: 'Purchased On',
      value: `📅 ${stats.purchasedOn}`,
    },
  ];

  return (
    <div
      className={cn(
        'bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4',
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-900">Course Purchase &amp; Learning Stats</h2>
        <div className="text-xs text-slate-500 bg-slate-50 px-3 py-1 rounded-full border border-gray-100">
          Showing {stats.name}
        </div>
      </div>

      <div className="space-y-3">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-50 border border-gray-100">
              {row.icon}
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-slate-500">{row.label}</span>
              <span className="text-sm font-medium text-slate-900">{row.value}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="h-px bg-gray-100 my-1"></div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm text-slate-700">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-slate-500" />
            <span>Progress to next level</span>
          </div>
          <span className="text-slate-600 font-medium">{stats.progressPercent}%</span>
        </div>
        <div className="w-full h-2 rounded-full bg-gray-200 overflow-hidden">
          <div
            className="h-full bg-blue-500 rounded-full transition-all"
            style={{ width: `${stats.progressPercent}%` }}
          />
        </div>
      </div>

      <div className="h-px bg-gray-100 my-1"></div>

      <p className="text-sm text-slate-600">
        You joined the learning program recently — keep growing!
      </p>
    </div>
  );
};

export default PurchaseStats;

