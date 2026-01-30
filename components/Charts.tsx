import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { StatSummary } from '../types';

interface ChartsProps {
  stats: StatSummary;
}

const COLORS = ['#0ea5e9', '#22c55e', '#eab308', '#f97316', '#ef4444', '#8b5cf6', '#a855f7', '#ec4899'];

export const DashboardCharts: React.FC<ChartsProps> = ({ stats }) => {
  
  // Transform group stats for Pie Chart
  const groupDistribution = stats.groupStats.map(g => ({
      name: g.groupName,
      value: g.totalRevenue
  })).sort((a, b) => b.value - a.value);

  return (
    <div className="space-y-6">
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Group Revenue Pie Chart (UPDATED from Type Distribution) */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Tỷ trọng Doanh thu theo Nhóm</h3>
            <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                <Pie
                    data={groupDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => percent > 0.05 ? `${name} ${(percent * 100).toFixed(0)}%` : ''}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                >
                    {groupDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                </Pie>
                <Tooltip formatter={(value: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)} />
                <Legend />
                </PieChart>
            </ResponsiveContainer>
            </div>
        </div>

        {/* Daily Trend Line Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Xu hướng doanh thu theo ngày</h3>
            <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.dailyTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{fontSize: 12}} stroke="#64748b" />
                <YAxis tickFormatter={(value) => `${value / 1000}k`} tick={{fontSize: 12}} stroke="#64748b" />
                <Tooltip formatter={(value: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)} />
                <Legend />
                <Line type="monotone" dataKey="amount" name="Tổng tiền" stroke="#0ea5e9" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
            </ResponsiveContainer>
            </div>
        </div>
      </div>
      
      {/* Group Revenue Chart */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
         <h3 className="text-lg font-semibold text-slate-800 mb-4">Tài chính theo Nhóm cược (Doanh thu vs Trả thưởng)</h3>
         <div style={{ width: '100%', height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.groupStats}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="groupName" stroke="#64748b" />
                    <YAxis tickFormatter={(value) => `${value / 1000}k`} stroke="#64748b" />
                    <Tooltip formatter={(value: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)} />
                    <Legend />
                    <Bar dataKey="totalRevenue" name="Tiền đánh" fill="#0ea5e9" radius={[4, 4, 0, 0]} maxBarSize={60} />
                    <Bar dataKey="totalPayout" name="Tiền trả" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={60} />
                </BarChart>
            </ResponsiveContainer>
         </div>
      </div>

      {/* Top Numbers Bar Chart */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Top 10 Số được cược nhiều nhất (Theo số lần)</h3>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.topNumbers.slice(0, 10)}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="number" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip 
                formatter={(value: any, name: string) => {
                   // Kiểm tra name được truyền vào từ Bar component
                   if (name === 'Số lần cược' || name === 'count') return [value, 'Số lần cược'];
                   return [new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value), 'Tổng tiền'];
                }}
              />
              <Legend />
              <Bar dataKey="count" name="Số lần cược" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};