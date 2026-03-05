import React from 'react';
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const revenueData = [
  { hour: '10 AM', revenue: 200 },
  { hour: '12 PM', revenue: 450 },
  { hour: '2 PM', revenue: 600 },
  { hour: '4 PM', revenue: 750 },
  { hour: '6 PM', revenue: 900 },
];

const UserRevenueChart: React.FC = () => {
  return (
    <div className="bg-white shadow-sm rounded-xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold text-slate-900">Your Revenue Activity</h3>
        <span className="text-sm text-slate-600">Total Earned: ₹900</span>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={revenueData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="#f1f5f9" vertical={false} />
            <XAxis dataKey="hour" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', boxShadow: '0 4px 10px rgba(0,0,0,0.08)' }}
              labelStyle={{ color: '#0f172a', fontWeight: 600 }}
              formatter={(value: number) => [`₹${value}`, 'Revenue']}
            />
            <Line type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2.4} dot={{ r: 4, fill: '#2563eb' }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default UserRevenueChart;

