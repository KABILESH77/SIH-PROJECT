import React from 'react';

const userStatsData = [
  { name: 'Mathu', streak: 1, patterns: 3, level: 'Beginner' },
  { name: 'Mithun', streak: 1, patterns: 5, level: 'Beginner' },
  { name: 'Naresh', streak: 1, patterns: 2, level: 'Beginner' },
  { name: 'Kabilesh', streak: 1, patterns: 1, level: 'New' },
  { name: 'Lingesh', streak: 1, patterns: 4, level: 'Beginner' },
  { name: 'Melvin', streak: 1, patterns: 6, level: 'Beginner' },
];

const selectedUser = userStatsData.find((u) => u.name === 'Mithun') || userStatsData[0];

const UserStatsCard: React.FC = () => {
  const initials = selectedUser.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 space-y-3">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-slate-100 border border-gray-200 flex items-center justify-center text-sm font-semibold text-slate-700">
          {initials}
        </div>
        <div>
          <p className="text-sm text-slate-500">Logged-in user</p>
          <p className="text-base font-semibold text-slate-900">{selectedUser.name}</p>
        </div>
      </div>

      <div className="h-px bg-gray-100 my-2"></div>

      <div className="space-y-2 text-sm text-slate-700">
        <div className="flex items-center justify-between">
          <span className="text-slate-500">Streak</span>
          <span className="font-medium">🔥 {selectedUser.streak} Day</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-500">Patterns Learned</span>
          <span className="font-medium">🌀 {selectedUser.patterns}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-500">Level</span>
          <span className="font-medium">⭐ {selectedUser.level}</span>
        </div>
      </div>
    </div>
  );
};

export default UserStatsCard;

