import React, { useMemo } from 'react';
import { LotteryResult } from '../types';
import { Trophy, Disc, AlignLeft, RefreshCw } from 'lucide-react';
import { parseDateString } from '../utils';

interface ResultViewProps {
  result: LotteryResult | null;
  dateStr: string;
  onRefresh?: () => void;
}

export const ResultView: React.FC<ResultViewProps> = ({ result, dateStr, onRefresh }) => {
  
  // Calculate Loto Head/Tail stats
  const lotoStats = useMemo(() => {
    if (!result) return null;
    const heads: Record<string, string[]> = {};
    const tails: Record<string, string[]> = {};

    // Initialize 0-9
    for(let i=0; i<=9; i++) {
        heads[i] = [];
        tails[i] = [];
    }

    result.loto.forEach(l => {
        const head = l[0];
        const tail = l[1];
        if (heads[head]) heads[head].push(l);
        if (tails[tail]) tails[tail].push(l);
    });

    return { heads, tails };
  }, [result]);

  const getDayLabel = (d: string) => {
      const date = parseDateString(d);
      if (!date) return '';
      const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
      return days[date.getDay()];
  };

  const dayOfWeek = dateStr ? getDayLabel(dateStr) : '';

  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center h-96 bg-white rounded-xl shadow-sm border border-slate-200 text-slate-400 transition-all">
        <Trophy className="w-16 h-16 mb-4 opacity-20" />
        <h3 className="text-xl font-medium">Chưa có kết quả xổ số</h3>
        <p className="mt-2 text-sm text-center max-w-xs">
             Dữ liệu chưa được cập nhật. Vui lòng chọn ngày khác hoặc thử lấy kết quả mới nhất.
        </p>
        <p className="mt-3 text-xs font-mono bg-slate-100 px-3 py-1.5 rounded-full text-slate-500">
             {dateStr || 'Chưa chọn ngày'} {dayOfWeek ? `(${dayOfWeek})` : ''}
        </p>
        
        {onRefresh && (
            <button 
                onClick={onRefresh}
                className="mt-6 flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-md shadow-emerald-200 transition-all active:scale-95"
            >
                <RefreshCw className="w-4 h-4" />
                Lấy kết quả ngay
            </button>
        )}
      </div>
    );
  }

  const { prizes } = result;
  
  // Recalculate weekday for the result date to be sure
  const resultDay = getDayLabel(result.date);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
      {/* Traditional XSMB Table */}
      <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-red-600 text-white p-4 text-center">
            <h2 className="text-xl font-bold uppercase tracking-wider">Kết quả Xổ Số Miền Bắc</h2>
            <p className="text-sm opacity-90 mt-1 font-medium">
                {resultDay ? `${resultDay} - ` : ''}{result.date}
            </p>
        </div>
        
        <div className="p-1">
            <table className="w-full text-center border-collapse">
                <tbody>
                    <tr className="border-b border-slate-200">
                        <td className="w-24 p-3 font-medium text-slate-500 bg-slate-50 text-sm">Đặc Biệt</td>
                        <td className="p-3">
                            <span className="text-3xl md:text-4xl font-black text-red-600 tracking-widest">
                                {prizes.special}
                            </span>
                        </td>
                    </tr>
                    <tr className="border-b border-slate-200">
                        <td className="p-3 font-medium text-slate-500 bg-slate-50 text-sm">Giải Nhất</td>
                        <td className="p-3">
                            <span className="text-xl font-bold text-slate-800">{prizes.prize1}</span>
                        </td>
                    </tr>
                    <tr className="border-b border-slate-200 bg-slate-50/30">
                        <td className="p-3 font-medium text-slate-500 bg-slate-50 text-sm">Giải Nhì</td>
                        <td className="p-3">
                             <div className="flex justify-center gap-8 md:gap-16">
                                {prizes.prize2.map((p, i) => (
                                    <span key={i} className="text-lg font-bold text-slate-800">{p}</span>
                                ))}
                             </div>
                        </td>
                    </tr>
                    <tr className="border-b border-slate-200">
                        <td className="p-3 font-medium text-slate-500 bg-slate-50 text-sm">Giải Ba</td>
                        <td className="p-3">
                             <div className="grid grid-cols-3 gap-y-2 gap-x-4 max-w-md mx-auto">
                                {prizes.prize3.map((p, i) => (
                                    <span key={i} className="text-lg font-bold text-slate-700">{p}</span>
                                ))}
                             </div>
                        </td>
                    </tr>
                    <tr className="border-b border-slate-200 bg-slate-50/30">
                        <td className="p-3 font-medium text-slate-500 bg-slate-50 text-sm">Giải Tư</td>
                        <td className="p-3">
                             <div className="grid grid-cols-4 gap-2 max-w-md mx-auto">
                                {prizes.prize4.map((p, i) => (
                                    <span key={i} className="text-lg font-bold text-slate-700">{p}</span>
                                ))}
                             </div>
                        </td>
                    </tr>
                    <tr className="border-b border-slate-200">
                        <td className="p-3 font-medium text-slate-500 bg-slate-50 text-sm">Giải Năm</td>
                        <td className="p-3">
                             <div className="grid grid-cols-3 gap-y-2 gap-x-4 max-w-md mx-auto">
                                {prizes.prize5.map((p, i) => (
                                    <span key={i} className="text-lg font-bold text-slate-700">{p}</span>
                                ))}
                             </div>
                        </td>
                    </tr>
                    <tr className="border-b border-slate-200 bg-slate-50/30">
                        <td className="p-3 font-medium text-slate-500 bg-slate-50 text-sm">Giải Sáu</td>
                        <td className="p-3">
                             <div className="flex justify-center gap-8 md:gap-12">
                                {prizes.prize6.map((p, i) => (
                                    <span key={i} className="text-lg font-bold text-slate-700">{p}</span>
                                ))}
                             </div>
                        </td>
                    </tr>
                    <tr className="">
                        <td className="p-3 font-medium text-slate-500 bg-slate-50 text-sm">Giải Bảy</td>
                        <td className="p-3">
                             <div className="flex justify-center gap-6 md:gap-10">
                                {prizes.prize7.map((p, i) => (
                                    <span key={i} className="text-lg font-bold text-red-600">{p}</span>
                                ))}
                             </div>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
      </div>

      {/* Analysis Side Panel */}
      <div className="space-y-6">
        {/* Quick Win Tables */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <h3 className="text-sm font-bold text-slate-800 uppercase flex items-center gap-2 mb-3 pb-2 border-b border-slate-100">
                <Disc className="w-4 h-4 text-emerald-600" />
                Kết quả cần dò
            </h3>
            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500">Đề (Đặc Biệt)</span>
                    <span className="text-2xl font-black text-red-600">{prizes.special.slice(-2)}</span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500">3 Càng</span>
                    <span className="text-xl font-bold text-slate-800">{prizes.special.slice(-3)}</span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500">Nhất (2 số)</span>
                    <span className="text-xl font-bold text-slate-800">{prizes.prize1.slice(-2)}</span>
                </div>
                 <div className="flex justify-between items-start">
                    <span className="text-sm text-slate-500 pt-1">Đầu (Giải 7)</span>
                    <div className="flex gap-2 flex-wrap justify-end max-w-[150px]">
                        {prizes.prize7.map(p => (
                             <span key={p} className="px-2 py-0.5 bg-slate-100 rounded text-slate-800 font-medium text-sm">{p.slice(-2)}</span>
                        ))}
                    </div>
                </div>
            </div>
        </div>

        {/* Loto Head Stats */}
        {lotoStats && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <h3 className="text-sm font-bold text-slate-800 uppercase flex items-center gap-2 p-4 bg-slate-50 border-b border-slate-200">
                    <AlignLeft className="w-4 h-4 text-blue-600" />
                    Thống kê Đầu Loto
                </h3>
                <table className="w-full text-sm">
                    <thead>
                        <tr className="text-xs text-slate-400 border-b border-slate-100">
                            <th className="py-2 w-10 text-center font-normal">Đầu</th>
                            <th className="py-2 text-left font-normal px-2">Loto về</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {[0,1,2,3,4,5,6,7,8,9].map(num => (
                            <tr key={num} className="hover:bg-slate-50">
                                <td className="py-2 text-center font-bold text-slate-600">{num}</td>
                                <td className="py-2 px-2">
                                    {lotoStats.heads[num].length > 0 ? (
                                        <div className="flex flex-wrap gap-1">
                                            {lotoStats.heads[num].map((val, idx) => (
                                                <span key={idx} className={`inline-block font-medium ${val === prizes.special.slice(-2) ? 'text-red-600 font-bold' : 'text-slate-800'}`}>
                                                    {val.slice(-2)}{idx < lotoStats.heads[num].length - 1 ? ',' : ''}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        <span className="text-slate-300 text-xs italic">Câm</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
      </div>
    </div>
  );
};