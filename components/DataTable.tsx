import React, { useState, useMemo } from 'react';
import { BetRecord, CustomRateConfig } from '../types';
import { formatCurrency, getWinMultiplier } from '../utils';
import { Search, ChevronDown, ChevronUp, Trophy, MessageSquare } from 'lucide-react';

interface DataTableProps {
  data: BetRecord[];
  customRates: CustomRateConfig;
}

export const DataTable: React.FC<DataTableProps> = ({ data, customRates }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<keyof BetRecord | 'winAmount'>('timestamp');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const handleSort = (field: keyof BetRecord | 'winAmount') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const filteredAndSortedData = useMemo(() => {
    return data
      .filter(record => 
        record.zaloName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.number.includes(searchTerm) ||
        record.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.originalMessage.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => {
        let aValue: any = a[sortField as keyof BetRecord];
        let bValue: any = b[sortField as keyof BetRecord];

        // Custom calculation for Win Amount
        if (sortField === 'winAmount') {
           aValue = a.status === 'WIN' ? a.amount * getWinMultiplier(a.type, a.groupName, customRates) : 0;
           bValue = b.status === 'WIN' ? b.amount * getWinMultiplier(b.type, b.groupName, customRates) : 0;
           return sortDirection === 'asc' ? (aValue - bValue) : (bValue - aValue);
        }
        
        // Handle numeric sorting for amount
        if (sortField === 'amount') {
           return sortDirection === 'asc' ? (a.amount - b.amount) : (b.amount - a.amount);
        }
        
        // Custom sort for status to put WIN on top
        if (sortField === 'status') {
             const statusOrder = { 'WIN': 2, 'LOSE': 1, 'PENDING': 0, undefined: -1 };
             const sA = statusOrder[a.status || 'PENDING'] || 0;
             const sB = statusOrder[b.status || 'PENDING'] || 0;
             return sortDirection === 'asc' ? sA - sB : sB - sA;
        }

        if ((aValue ?? '') < (bValue ?? '')) return sortDirection === 'asc' ? -1 : 1;
        if ((aValue ?? '') > (bValue ?? '')) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
  }, [data, searchTerm, sortField, sortDirection, customRates]);

  // Calculate total win amount
  const totalWinAmount = filteredAndSortedData.reduce((sum, record) => {
      if (record.status === 'WIN') {
          return sum + (record.amount * getWinMultiplier(record.type, record.groupName, customRates));
      }
      return sum;
  }, 0);

  const SortIcon = ({ field }: { field: keyof BetRecord | 'winAmount' }) => {
    if (sortField !== field) return <ChevronDown className="w-4 h-4 text-slate-300 opacity-50" />;
    return sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 text-emerald-600" /> : <ChevronDown className="w-4 h-4 text-emerald-600" />;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-4 justify-between items-center bg-white z-20 shrink-0">
        <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-slate-800">Dữ liệu chi tiết</h3>
            <span className="text-xs px-2 py-1 bg-slate-100 rounded-full text-slate-500 font-medium">{filteredAndSortedData.length} bản ghi</span>
        </div>
        
        <div className="relative w-full sm:w-72">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg leading-5 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition-shadow"
            placeholder="Tìm theo tên, số, tin nhắn..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 overflow-auto custom-scrollbar relative">
        <table className="w-full text-left border-collapse min-w-[1000px]">
          <thead className="bg-slate-50 text-slate-600 text-xs font-bold uppercase tracking-wider sticky top-0 z-10 shadow-sm">
            <tr>
              <th className="px-4 py-3 w-12 text-center text-slate-400">#</th>
              <th className="px-4 py-3 cursor-pointer hover:bg-slate-100 whitespace-nowrap" onClick={() => handleSort('date')}>
                <div className="flex items-center gap-1">Ngày <SortIcon field="date" /></div>
              </th>
               <th className="px-4 py-3 cursor-pointer hover:bg-slate-100 whitespace-nowrap" onClick={() => handleSort('timestamp')}>
                <div className="flex items-center gap-1">Giờ <SortIcon field="timestamp" /></div>
              </th>
              <th className="px-4 py-3 cursor-pointer hover:bg-slate-100 whitespace-nowrap" onClick={() => handleSort('zaloName')}>
                <div className="flex items-center gap-1">Người chơi <SortIcon field="zaloName" /></div>
              </th>
              {/* Cột Tin nhắn gốc */}
              <th className="px-4 py-3 cursor-pointer hover:bg-slate-100 whitespace-nowrap" onClick={() => handleSort('originalMessage')}>
                <div className="flex items-center gap-1">Tin nhắn gốc <SortIcon field="originalMessage" /></div>
              </th>
              <th className="px-4 py-3 cursor-pointer hover:bg-slate-100 whitespace-nowrap" onClick={() => handleSort('groupName')}>
                <div className="flex items-center gap-1">Nhóm <SortIcon field="groupName" /></div>
              </th>
              <th className="px-4 py-3 cursor-pointer hover:bg-slate-100 whitespace-nowrap" onClick={() => handleSort('type')}>
                <div className="flex items-center gap-1">Loại <SortIcon field="type" /></div>
              </th>
              <th className="px-4 py-3 cursor-pointer hover:bg-slate-100 whitespace-nowrap" onClick={() => handleSort('number')}>
                <div className="flex items-center gap-1">Số <SortIcon field="number" /></div>
              </th>
              <th className="px-4 py-3 cursor-pointer hover:bg-slate-100 text-right whitespace-nowrap" onClick={() => handleSort('amount')}>
                <div className="flex items-center justify-end gap-1">Tiền cược <SortIcon field="amount" /></div>
              </th>
              <th className="px-4 py-3 cursor-pointer hover:bg-slate-100 text-right whitespace-nowrap" onClick={() => handleSort('winAmount')}>
                 <div className="flex items-center justify-end gap-1 text-emerald-600">Tiền trúng <SortIcon field="winAmount" /></div>
              </th>
              <th className="px-4 py-3 cursor-pointer hover:bg-slate-100 text-center whitespace-nowrap" onClick={() => handleSort('status')}>
                <div className="flex items-center justify-center gap-1">KQ <SortIcon field="status" /></div>
              </th>
            </tr>
          </thead>
          <tbody className="text-sm divide-y divide-slate-100 bg-white">
            {filteredAndSortedData.map((record, index) => {
              const winAmt = record.status === 'WIN' ? record.amount * getWinMultiplier(record.type, record.groupName, customRates) : 0;
              return (
                <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-2.5 text-center text-slate-400 font-medium text-xs">{index + 1}</td>
                    <td className="px-4 py-2.5 whitespace-nowrap text-slate-500">{record.date}</td>
                    <td className="px-4 py-2.5 whitespace-nowrap text-slate-400 text-xs">
                        {record.timestamp.split(' ')[1] || record.timestamp}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-slate-800 whitespace-nowrap">{record.zaloName}</td>
                    
                    {/* Hiển thị Tin nhắn gốc */}
                    <td className="px-4 py-2.5 relative group max-w-[200px]">
                        <div className="flex items-center gap-2 cursor-help">
                           <MessageSquare className="w-3.5 h-3.5 text-slate-300 flex-shrink-0" />
                           <span className="truncate text-xs text-slate-500 font-mono block w-full" title={record.originalMessage}>
                               {record.originalMessage}
                           </span>
                        </div>
                        {/* Tooltip tùy chỉnh hiển thị khi hover */}
                        <div className="absolute left-4 bottom-full mb-2 hidden group-hover:block z-50 w-64 p-3 bg-slate-800 text-white text-xs rounded-lg shadow-xl border border-slate-700 pointer-events-none break-words whitespace-normal leading-relaxed">
                            <div className="font-bold mb-1 text-slate-300">Tin nhắn gốc:</div>
                            {record.originalMessage}
                            <div className="absolute -bottom-1 left-4 w-2 h-2 bg-slate-800 rotate-45 border-b border-r border-slate-700"></div>
                        </div>
                    </td>

                    <td className="px-4 py-2.5 text-slate-500 whitespace-nowrap">{record.groupName}</td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                        <span className="px-2 py-1 rounded bg-slate-100 text-slate-600 text-xs font-bold border border-slate-200">
                        {record.type}
                        </span>
                    </td>
                    <td className="px-4 py-2.5 font-mono font-bold text-slate-800 whitespace-nowrap">{record.number}</td>
                    <td className="px-4 py-2.5 text-right font-medium text-slate-600 whitespace-nowrap">
                        {formatCurrency(record.amount)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-bold text-emerald-600 whitespace-nowrap">
                        {winAmt > 0 ? formatCurrency(winAmt) : '-'}
                    </td>
                    <td className="px-4 py-2.5 text-center whitespace-nowrap">
                        {record.status === 'WIN' ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <Trophy className="w-3 h-3 mr-1" /> Thắng
                        </span>
                        ) : record.status === 'LOSE' ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-500">
                            Trượt
                        </span>
                        ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
                            Chờ
                        </span>
                        )}
                    </td>
                </tr>
              );
            })}
            {filteredAndSortedData.length === 0 && (
                <tr>
                    <td colSpan={11} className="px-6 py-12 text-center text-slate-400">
                        Không tìm thấy dữ liệu phù hợp
                    </td>
                </tr>
            )}
          </tbody>
          {filteredAndSortedData.length > 0 && (
             <tfoot className="bg-slate-50 font-bold text-slate-800 border-t border-slate-200 shadow-inner sticky bottom-0 z-10">
                <tr>
                    <td colSpan={8} className="px-4 py-3 text-right uppercase text-xs text-slate-500">Tổng cộng:</td>
                    <td className="px-4 py-3 text-right text-blue-700 whitespace-nowrap">
                         {formatCurrency(filteredAndSortedData.reduce((sum, r) => sum + r.amount, 0))}
                    </td>
                    <td className="px-4 py-3 text-right text-emerald-700 whitespace-nowrap">
                         {formatCurrency(totalWinAmount)}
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