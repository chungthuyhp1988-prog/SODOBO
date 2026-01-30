import React, { useState, useEffect } from 'react';
import { CustomRateConfig } from '../types';
import { X, Save, RotateCcw, AlertCircle } from 'lucide-react';

interface GroupRateSettingsProps {
  groups: string[];
  currentRates: CustomRateConfig;
  onSave: (newRates: CustomRateConfig) => void;
  onClose: () => void;
}

const DEFAULT_RATES = {
  'DE': 90,
  'LO': 3.5, // 23 ăn 80
  'XIEN': 10,
  'XIEN3': 40,
  'XIEN4': 100,
  'BC': 400
};

export const GroupRateSettings: React.FC<GroupRateSettingsProps> = ({ groups, currentRates, onSave, onClose }) => {
  const [localRates, setLocalRates] = useState<CustomRateConfig>(currentRates);

  useEffect(() => {
      // Ensure all groups exist in local state
      const nextRates = { ...currentRates };
      groups.forEach(g => {
          if (!nextRates[g]) {
              nextRates[g] = { ...DEFAULT_RATES };
          } else {
              // Ensure all keys exist
              nextRates[g] = { ...DEFAULT_RATES, ...nextRates[g] };
          }
      });
      setLocalRates(nextRates);
  }, [groups, currentRates]);

  const handleChange = (group: string, type: string, value: string) => {
      const numVal = parseFloat(value);
      if (isNaN(numVal)) return;

      setLocalRates(prev => ({
          ...prev,
          [group]: {
              ...prev[group],
              [type]: numVal
          }
      }));
  };

  const handleResetGroup = (group: string) => {
      setLocalRates(prev => ({
          ...prev,
          [group]: { ...DEFAULT_RATES }
      }));
  };

  const handleSave = () => {
      onSave(localRates);
      onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[85vh] flex flex-col border border-slate-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50 rounded-t-xl">
            <div>
                <h3 className="text-lg font-bold text-slate-800">Cài đặt Tỷ lệ Trả thưởng</h3>
                <p className="text-xs text-slate-500">Điều chỉnh tỷ lệ ăn cược (1 ăn X) cho từng nhóm khách hàng</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500">
                <X className="w-5 h-5" />
            </button>
        </div>

        {/* Info Banner */}
        <div className="bg-blue-50 px-6 py-3 border-b border-blue-100 flex items-start gap-3">
             <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
             <div className="text-xs text-blue-800">
                 <p className="font-semibold mb-1">Hướng dẫn:</p>
                 <ul className="list-disc pl-4 space-y-1 opacity-90">
                     <li><strong>Đề:</strong> Tỷ lệ 1 ăn bao nhiêu (Mặc định 70). Áp dụng cho cả Đầu, Đuôi, Giải Nhất.</li>
                     <li><strong>Lô:</strong> Tỷ lệ ăn theo tiền cược (Mặc định 3.5, tức là 23 ăn 80, ~3.48).</li>
                     <li><strong>Xiên:</strong> Tỷ lệ ăn Xiên 2, 3, 4 (Mặc định 10, 40, 100).</li>
                     <li><strong>3 Càng:</strong> Tỷ lệ ăn 3 càng (Mặc định 400).</li>
                 </ul>
             </div>
        </div>

        {/* Table Content */}
        <div className="flex-1 overflow-auto p-0">
            <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm text-xs uppercase font-bold text-slate-500">
                    <tr>
                        <th className="px-6 py-4">Tên Nhóm</th>
                        <th className="px-2 py-4 w-24 text-center text-emerald-700">Đề (1 ăn X)</th>
                        <th className="px-2 py-4 w-24 text-center text-blue-700">Lô (x lần)</th>
                        <th className="px-2 py-4 w-24 text-center text-orange-700">Xiên 2</th>
                        <th className="px-2 py-4 w-24 text-center text-orange-800">Xiên 3</th>
                        <th className="px-2 py-4 w-24 text-center text-orange-900">Xiên 4</th>
                        <th className="px-2 py-4 w-24 text-center text-purple-700">3 Càng</th>
                        <th className="px-4 py-4 w-16 text-center">Reset</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                    {groups.map(group => {
                        const rates = localRates[group] || DEFAULT_RATES;
                        return (
                            <tr key={group} className="hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4 font-medium text-slate-800">
                                    {group || 'Khác (Không tên)'}
                                </td>
                                <td className="px-2 py-3 text-center">
                                    <input 
                                        type="number" 
                                        value={rates.DE}
                                        onChange={(e) => handleChange(group, 'DE', e.target.value)}
                                        className="w-16 text-center border border-slate-300 rounded px-1 py-1 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-bold text-emerald-600"
                                    />
                                </td>
                                <td className="px-2 py-3 text-center">
                                    <input 
                                        type="number" 
                                        step="0.1"
                                        value={rates.LO}
                                        onChange={(e) => handleChange(group, 'LO', e.target.value)}
                                        className="w-16 text-center border border-slate-300 rounded px-1 py-1 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-bold text-blue-600"
                                    />
                                </td>
                                <td className="px-2 py-3 text-center">
                                    <input 
                                        type="number" 
                                        value={rates.XIEN}
                                        onChange={(e) => handleChange(group, 'XIEN', e.target.value)}
                                        className="w-16 text-center border border-slate-300 rounded px-1 py-1 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 font-bold text-orange-600"
                                    />
                                </td>
                                 <td className="px-2 py-3 text-center">
                                    <input 
                                        type="number" 
                                        value={rates.XIEN3 ?? 40}
                                        onChange={(e) => handleChange(group, 'XIEN3', e.target.value)}
                                        className="w-16 text-center border border-slate-300 rounded px-1 py-1 focus:ring-2 focus:ring-orange-600 focus:border-orange-600 font-bold text-orange-700"
                                    />
                                </td>
                                 <td className="px-2 py-3 text-center">
                                    <input 
                                        type="number" 
                                        value={rates.XIEN4 ?? 100}
                                        onChange={(e) => handleChange(group, 'XIEN4', e.target.value)}
                                        className="w-16 text-center border border-slate-300 rounded px-1 py-1 focus:ring-2 focus:ring-orange-700 focus:border-orange-700 font-bold text-orange-800"
                                    />
                                </td>
                                <td className="px-2 py-3 text-center">
                                    <input 
                                        type="number" 
                                        value={rates.BC}
                                        onChange={(e) => handleChange(group, 'BC', e.target.value)}
                                        className="w-16 text-center border border-slate-300 rounded px-1 py-1 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-bold text-purple-600"
                                    />
                                </td>
                                <td className="px-4 py-3 text-center">
                                    <button 
                                        onClick={() => handleResetGroup(group)}
                                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                                        title="Đặt lại mặc định"
                                    >
                                        <RotateCcw className="w-4 h-4" />
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                    {groups.length === 0 && (
                        <tr>
                            <td colSpan={8} className="px-6 py-8 text-center text-slate-400">
                                Không tìm thấy nhóm nào trong dữ liệu.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 rounded-b-xl flex justify-end gap-3">
             <button 
                onClick={onClose}
                className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 font-medium hover:bg-slate-100 transition-colors"
            >
                Hủy bỏ
            </button>
            <button 
                onClick={handleSave}
                className="px-5 py-2.5 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700 shadow-md shadow-emerald-200 transition-colors flex items-center gap-2"
            >
                <Save className="w-4 h-4" />
                Lưu Thay Đổi
            </button>
        </div>

      </div>
    </div>
  );
};