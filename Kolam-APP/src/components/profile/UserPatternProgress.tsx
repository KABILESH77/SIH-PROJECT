import React from 'react';
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const user = { name: 'Mithun', patterns: 5 };

const patternProgress = [{ day: 'Day 1', patterns: user.patterns }];

const UserPatternProgress: React.FC = () => {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold text-slate-900">Your Pattern Progress</h3>
        <span className="text-sm text-slate-600">{user.name}</span>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={patternProgress} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="#f1f5f9" vertical={false} />
            <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', boxShadow: '0 4px 10px rgba(0,0,0,0.08)' }}
              labelStyle={{ color: '#0f172a', fontWeight: 600 }}
              formatter={(value: number) => [`${value} Patterns`, 'Patterns']}
            />
            <Bar dataKey="patterns" fill="#2563eb" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default UserPatternProgress;

