import React from 'react';
import { GroupStat } from '../types';
import { formatCurrency } from '../utils';
import { Trophy, TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';

interface GroupStatsProps {
  stats: GroupStat[];
  onViewDetails: (groupName: string) => void;
}

export const GroupStatsTable: React.FC<GroupStatsProps> = ({ stats, onViewDetails }) => {
  // Sort stats by Profit desc (Highest profit for House first)
  const sortedStats = [...stats].sort((a, b) => b.profit - a.profit);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-4 border-b border-slate-200 bg-slate-50">
        <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-emerald-500" />
          Thống kê Lợi nhuận theo Nhóm
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100 text-slate-600 text-xs font-bold uppercase tracking-wider">
              <th className="px-6 py-4">Tên nhóm</th>
              <th className="px-6 py-4 text-center">Số lượng cược</th>
              <th className="px-6 py-4 text-right">Tổng tiền đánh (Doanh thu)</th>
              <th className="px-6 py-4 text-right text-red-600">Tiền trúng (Trả thưởng)</th>
              <th className="px-6 py-4 text-right">Lợi nhuận</th>
              <th className="px-6 py-4 text-center">Chi tiết</th>
            </tr>
          </thead>
          <tbody className="text-sm divide-y divide-slate-100">
            {sortedStats.map((item) => (
              <tr key={item.groupName} className="hover:bg-slate-50 transition-colors group">
                <td className="px-6 py-4 font-medium text-slate-900">{item.groupName}</td>
                <td className="px-6 py-4 text-center text-slate-500">{item.totalBets}</td>
                <td className="px-6 py-4 text-right font-medium text-blue-600">
                  {formatCurrency(item.totalRevenue)}
                </td>
                <td className="px-6 py-4 text-right font-medium text-red-500">
                   {item.totalPayout > 0 ? formatCurrency(item.totalPayout) : '-'}
                </td>
                <td className="px-6 py-4 text-right font-bold">
                  <div className={`flex items-center justify-end gap-1 ${item.profit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {item.profit >= 0 ? (
                        <TrendingUp className="w-4 h-4" />
                    ) : (
                        <TrendingDown className="w-4 h-4" />
                    )}
                    {formatCurrency(item.profit)}
                  </div>
                </td>
                <td className="px-6 py-4 text-center">
                    <button 
                        onClick={() => onViewDetails(item.groupName)}
                        className="p-2 rounded-full text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors opacity-0 group-hover:opacity-100"
                        title="Xem chi tiết cược nhóm này"
                    >
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </td>
              </tr>
            ))}
            {sortedStats.length === 0 && (
                <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-400">Chưa có dữ liệu</td>
                </tr>
            )}
          </tbody>
          {sortedStats.length > 0 && (
             <tfoot className="bg-slate-50 font-bold text-slate-800 border-t border-slate-200">
                <tr>
                    <td className="px-6 py-4">TỔNG CỘNG</td>
                    <td className="px-6 py-4 text-center">
                        {sortedStats.reduce((sum, item) => sum + item.totalBets, 0)}
                    </td>
                    <td className="px-6 py-4 text-right text-blue-700">
                        {formatCurrency(sortedStats.reduce((sum, item) => sum + item.totalRevenue, 0))}
                    </td>
                    <td className="px-6 py-4 text-right text-red-700">
                        {formatCurrency(sortedStats.reduce((sum, item) => sum + item.totalPayout, 0))}
                    </td>
                    <td className="px-6 py-4 text-right">
                         {formatCurrency(sortedStats.reduce((sum, item) => sum + item.profit, 0))}
                    </td>
                    <td></td>
                </tr>
             </tfoot>
          )}
        </table>
      </div>
    </div>
  );
};