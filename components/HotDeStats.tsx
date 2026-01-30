import React, { useState, useMemo } from 'react';
import { BetRecord } from '../types';
import { formatCurrency, parseAmount } from '../utils';
import { 
  ShieldAlert, Trash2, Search, Zap, CheckCircle, ArrowRightLeft, Activity,
  LayoutGrid, SlidersHorizontal, CheckSquare, Send, Check, X, RefreshCw, ChevronDown, Info
} from 'lucide-react';

interface RiskManagementProps {
  rawBets: BetRecord[];
  transferredData: Record<string, number>;
  onBatchTransfer?: (items: { number: string; amount: number }[]) => void;
  onReset: () => void;
}

const RISK_RATE = 90; // Hệ số trả thưởng

const QUICK_AMOUNTS = [
  { label: '2tr', value: '2.000.000' },
  { label: '2.5tr', value: '2.500.000' },
  { label: '3tr', value: '3.000.000' },
  { label: '3.5tr', value: '3.500.000' },
  { label: '4tr', value: '4.000.000' },
  { label: '4.5tr', value: '4.500.000' },
  { label: '5tr', value: '5.000.000' },
  { label: '5.5tr', value: '5.500.000' },
  { label: '6tr', value: '6.000.000' },
  { label: '6.5tr', value: '6.500.000' },
  { label: '7tr', value: '7.000.000' },
  { label: '7.5tr', value: '7.500.000' },
  { label: '8tr', value: '8.000.000' },
  { label: '8.5tr', value: '8.500.000' },
  { label: '9tr', value: '9.000.000' },
  { label: '9.5tr', value: '9.500.000' },
  { label: '10tr', value: '10.000.000' },
];

const QUICK_THRESHOLDS = [
    { label: '100k', value: 100000 },
    { label: '200k', value: 200000 },
    { label: '500k', value: 500000 },
    { label: '1 Triệu', value: 1000000 },
    { label: '2 Triệu', value: 2000000 },
    { label: '3 Triệu', value: 3000000 },
    { label: '5 Triệu', value: 5000000 },
    { label: '10 Triệu', value: 10000000 },
    { label: '20 Triệu', value: 20000000 },
    { label: '50 Triệu', value: 50000000 },
];

// Danh sách các loại cược được phép lọc theo yêu cầu
const FILTER_OPTIONS = [
    { value: 'D', label: 'D (Đề)' },
    { value: 'B', label: 'B (Lô)' },
    { value: 'BC', label: 'BC (3 Càng)' },
    { value: 'X2', label: 'X2 (Xiên 2)' },
    { value: 'X3', label: 'X3 (Xiên 3)' },
    { value: 'X4', label: 'X4 (Xiên 4)' },
];

export const HotDeStats: React.FC<RiskManagementProps> = ({ rawBets, transferredData, onBatchTransfer, onReset }) => {
  // Mặc định chọn D
  const [selectedType, setSelectedType] = useState<string>('D');
  const [searchNumber, setSearchNumber] = useState<string>('');
  const [threshold, setThreshold] = useState<number>(1000000);
  const [pendingTransfers, setPendingTransfers] = useState<Record<string, number>>({});
  const [showAnalysis, setShowAnalysis] = useState(false);
  
  // State xem chi tiết số
  const [detailNumber, setDetailNumber] = useState<string | null>(null);
  
  // State cho chức năng chọn nhiều (Batch Selection)
  const [selectedNumbers, setSelectedNumbers] = useState<Set<string>>(new Set());
  const [batchAmountStr, setBatchAmountStr] = useState<string>('');

  const baseData = useMemo(() => {
    const filtered = rawBets.filter(b => {
      const t = b.type.toUpperCase();
      
      // Logic ánh xạ từ Filter Option sang dữ liệu thực tế
      switch (selectedType) {
          case 'D':
              // Lấy Đề và các biến thể
              return ['D', 'DE', 'DB', 'DAU', 'DUOI'].includes(t) || t.includes('DE');
          case 'B':
              // Lấy Lô và các biến thể
              return ['B', 'LO', 'BL'].includes(t) || t.includes('LO');
          case 'BC':
              // Lấy 3 Càng
              return ['BC', '3C'].includes(t);
          case 'X2':
              // Lấy Xiên 2
              return ['X2', 'XIEN2'].includes(t);
          case 'X3':
              // Lấy Xiên 3
              return ['X3', 'XIEN3'].includes(t);
          case 'X4':
              // Lấy Xiên 4
              return ['X4', 'XIEN4'].includes(t);
          default:
              return t === selectedType;
      }
    });

    const numMap = new Map<string, number>();
    filtered.forEach(b => {
      numMap.set(b.number, (numMap.get(b.number) || 0) + b.amount);
    });

    return Array.from(numMap.entries()).map(([number, totalAmount]) => {
      const transferred = transferredData[number] || 0;
      return { number, totalAmount, transferred, actualRemaining: totalAmount - transferred };
    });
  }, [rawBets, selectedType, transferredData]);

  const processedData = useMemo(() => {
    return baseData.map(item => {
      const pending = pendingTransfers[item.number] || 0;
      const visualRemaining = item.actualRemaining - pending;
      const isOverLimit = visualRemaining > threshold;
      const percent = threshold > 0 ? (visualRemaining / threshold) * 100 : 0;
      
      // Tính toán số tiền gợi ý chuyển (Excess)
      const suggestedTransfer = Math.max(0, visualRemaining - threshold);
      
      return { ...item, pending, remaining: visualRemaining, isOverLimit, percent, suggestedTransfer };
    }).sort((a, b) => b.remaining - a.remaining);
  }, [baseData, threshold, pendingTransfers]);

  const displayData = useMemo(() => {
    if (!searchNumber) return processedData;
    return processedData.filter(item => item.number.includes(searchNumber));
  }, [processedData, searchNumber]);

  // Lấy danh sách tin nhắn chi tiết cho số đang xem
  const detailRecords = useMemo(() => {
    if (!detailNumber) return [];
    return rawBets
      .filter(b => {
        const t = b.type.toUpperCase();
        let matchesType = false;

        // Tái sử dụng logic lọc giống baseData để hiển thị đúng chi tiết
        switch (selectedType) {
            case 'D': matchesType = ['D', 'DE', 'DB', 'DAU', 'DUOI'].includes(t) || t.includes('DE'); break;
            case 'B': matchesType = ['B', 'LO', 'BL'].includes(t) || t.includes('LO'); break;
            case 'BC': matchesType = ['BC', '3C'].includes(t); break;
            case 'X2': matchesType = ['X2', 'XIEN2'].includes(t); break;
            case 'X3': matchesType = ['X3', 'XIEN3'].includes(t); break;
            case 'X4': matchesType = ['X4', 'XIEN4'].includes(t); break;
            default: matchesType = t === selectedType;
        }
        
        return b.number === detailNumber && matchesType;
      })
      .sort((a, b) => b.amount - a.amount);
  }, [detailNumber, rawBets, selectedType]);

  const metrics = useMemo(() => {
    const totalRevenue = baseData.reduce((s: number, i) => s + i.totalAmount, 0);
    const totalTransferred = baseData.reduce((s: number, i) => s + i.transferred, 0);
    const totalPending = Object.values(pendingTransfers).reduce((s: number, v) => s + (v as number), 0);
    const maxNumberRemaining = Math.max(...processedData.map(p => p.remaining), 0);
    const maxRiskAmount = maxNumberRemaining * RISK_RATE;
    const minProfit = totalRevenue - (totalTransferred + totalPending) - maxRiskAmount;
    
    return { totalPending, minProfit, pendingCount: Object.keys(pendingTransfers).length, maxNumberRemaining, maxRiskAmount };
  }, [baseData, pendingTransfers, processedData]);

  // --- ANALYSIS DATA CALCULATION ---
  const analysisData = useMemo(() => {
    const maxBet = Math.max(...baseData.map(d => d.actualRemaining), 0);
    const limit = Math.max(maxBet + 500000, 10000000); 

    const steps = [0];
    let current = 100000;
    while (current <= limit) {
        steps.push(current);
        if (current < 3000000) current += 100000;
        else if (current < 6000000) current += 200000; 
        else current += 500000;
    }
    
    const currentNetRevenue = baseData.reduce((s: number, i) => s + i.actualRemaining, 0); 
    const totalNumbers = 100; 

    return steps.map(m => {
        const excess = baseData.filter(p => p.actualRemaining > m).reduce((s: number, p) => s + (p.actualRemaining - m), 0);
        const revenueRetained = currentNetRevenue - excess;
        const maxRisk = m * RISK_RATE;
        const minProfit = revenueRetained - maxRisk;

        let losingNumbersCount = 0;
        baseData.forEach(item => {
            const heldAmount = Math.min(item.actualRemaining, m);
            const payout = heldAmount * RISK_RATE;
            const profitIfHit = revenueRetained - payout;
            if (profitIfHit < 0) losingNumbersCount++;
        });

        const unplayedCount = Math.max(0, totalNumbers - baseData.length);
        if (revenueRetained < 0) {
            losingNumbersCount += unplayedCount;
        }

        const lossProbability = (losingNumbersCount / totalNumbers) * 100;
        
        return {
            threshold: m,
            transferCost: excess,
            maxRisk: maxRisk,
            minProfit: minProfit,
            lossProb: lossProbability,
            percent: `${lossProbability.toFixed(0)}%`
        };
    }).sort((a, b) => a.threshold - b.threshold);
  }, [baseData]);

  const optimalOption = useMemo(() => {
      if (analysisData.length === 0) return null;
      return analysisData.reduce((prev, curr) => (curr.minProfit > prev.minProfit) ? curr : prev, analysisData[0]);
  }, [analysisData]);

  // --- HANDLERS ---

  const handleApplyThreshold = (value: number) => {
    setThreshold(value);
    setShowAnalysis(false);
  };

  const toggleSelection = (number: string) => {
    const newSet = new Set(selectedNumbers);
    if (newSet.has(number)) {
      newSet.delete(number);
    } else {
      newSet.add(number);
    }
    setSelectedNumbers(newSet);
  };

  const toggleSelectAll = () => {
    if (selectedNumbers.size === displayData.length) {
      setSelectedNumbers(new Set());
    } else {
      setSelectedNumbers(new Set(displayData.map(d => d.number)));
    }
  };

  const handleSelectOverLimit = () => {
    const newPending = { ...pendingTransfers };
    let hasChange = false;

    // Duyệt qua danh sách hiển thị
    displayData.forEach(item => {
      // Nếu vượt mức VÀ có số gợi ý chuyển (Phần dư) > 0
      if (item.isOverLimit && item.suggestedTransfer > 0) {
         // Cộng dồn vào danh sách chờ
         newPending[item.number] = (newPending[item.number] || 0) + item.suggestedTransfer;
         hasChange = true;
      }
    });

    if (hasChange) {
       setPendingTransfers(newPending);
       setSelectedNumbers(new Set()); // Xóa lựa chọn checkbox nếu có để tránh rối
    }
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/\D/g, '');
    if (!rawValue) {
        setBatchAmountStr('');
        return;
    }
    const num = parseInt(rawValue, 10);
    setBatchAmountStr(num.toLocaleString('vi-VN'));
  };

  const handleBatchAction = () => {
    const amount = parseAmount(batchAmountStr);
    const newPending = { ...pendingTransfers };
    
    selectedNumbers.forEach(num => {
       const item = processedData.find(d => d.number === num);
       if (item) {
          // Nếu ô nhập tiền có giá trị > 0 thì dùng giá trị đó
          // Nếu ô nhập tiền để trống (amount=0) thì dùng số tiền gợi ý (phần dư)
          const transferVal = amount > 0 ? amount : item.suggestedTransfer;
          if (transferVal > 0) {
             newPending[num] = (newPending[num] ?? 0) + transferVal;
          }
       }
    });

    setPendingTransfers(newPending);
    setSelectedNumbers(new Set());
    setBatchAmountStr('');
  };

  const handleSingleTransfer = (number: string, amount: number) => {
     setPendingTransfers(prev => ({
         ...prev,
         [number]: (prev[number] ?? 0) + amount
     }));
  };

  const handleConfirm = async () => {
    const items = Object.entries(pendingTransfers).map(([num, amt]) => ({ number: num, amount: Number(amt) }));
    
    if (items.length > 0) {
        // Thực hiện copy vào clipboard
        try {
            // Định dạng: Số x Tiền (Đơn vị k)
            const content = items
                .sort((a, b) => {
                    const numA = parseInt(a.number, 10) || 0;
                    const numB = parseInt(b.number, 10) || 0;
                    return numA - numB;
                })
                .map(item => {
                    const amountK = item.amount / 1000;
                    return `${item.number} x ${amountK}k`;
                })
                .join('\n');
            
            await navigator.clipboard.writeText(content);
        } catch (error) {
            console.error("Lỗi copy:", error);
        }
    }

    if (onBatchTransfer) onBatchTransfer(items);
    setPendingTransfers({});
  };

  const handleFullReset = () => {
    // Xóa trạng thái tạm thời (pending)
    setPendingTransfers({});
    setSelectedNumbers(new Set());
    setBatchAmountStr('');
    // Gọi hàm reset từ cha (xóa lịch sử transferredData)
    onReset();
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col h-[calc(100vh-160px)] overflow-hidden relative">
      {/* Tool Header */}
      <div className="p-4 border-b bg-white flex flex-wrap items-center gap-4 shrink-0 z-20">
        <div className="flex items-center gap-2 font-bold text-slate-700 text-sm">
           <ShieldAlert className="text-orange-600 w-4 h-4" /> 
           QUẢN LÝ RỦI RO
        </div>
        
        <div className="h-4 w-px bg-slate-200"></div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
             <LayoutGrid className="w-3.5 h-3.5 ml-2 text-slate-400" />
             <select 
                value={selectedType} 
                onChange={e => setSelectedType(e.target.value)} 
                className="bg-transparent border-none text-[12px] font-bold text-slate-700 focus:ring-0 outline-none pr-6 cursor-pointer max-w-[200px]"
             >
                {FILTER_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
             </select>
          </div>
          
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
             <SlidersHorizontal className="w-3.5 h-3.5 ml-2 text-slate-400" />
             <select className="bg-transparent border-none text-[12px] font-bold text-slate-700 focus:ring-0 outline-none pr-6 cursor-pointer">
                <option>Tất cả Nhóm</option>
             </select>
          </div>
        </div>

        <div className="relative w-48">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" placeholder="Tìm số..." value={searchNumber} onChange={e => setSearchNumber(e.target.value)} className="w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>

        {/* Threshold Input with Quick Select Dropdown */}
        <div className="relative group/thresh">
            <div className="flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-1.5 bg-slate-50 hover:bg-slate-100 transition-colors">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[10px] font-bold text-slate-400 uppercase">Mốc ôm:</span>
            <input type="text" value={threshold.toLocaleString('vi-VN')} onChange={e => setThreshold(parseInt(e.target.value.replace(/\D/g, '')) || 0)} className="w-24 text-right font-black text-xs outline-none bg-transparent text-indigo-700" />
            <ChevronDown className="w-3 h-3 text-slate-400" />
            </div>
            
            {/* Hover Dropdown */}
            <div className="absolute top-full left-0 mt-1 w-40 bg-white border border-slate-200 rounded-lg shadow-xl z-50 hidden group-hover/thresh:block overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                <div className="py-1 max-h-64 overflow-y-auto custom-scrollbar">
                    <p className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase bg-slate-50 border-b border-slate-100">Chọn nhanh</p>
                    {QUICK_THRESHOLDS.map(opt => (
                        <button 
                            key={opt.value}
                            onClick={() => setThreshold(opt.value)}
                            className={`w-full text-left px-3 py-2 text-xs font-medium hover:bg-indigo-50 hover:text-indigo-600 transition-colors flex justify-between items-center ${threshold === opt.value ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-600'}`}
                        >
                            {opt.label}
                            {threshold === opt.value && <Check className="w-3 h-3" />}
                        </button>
                    ))}
                </div>
            </div>
        </div>

        <button onClick={() => setShowAnalysis(true)} className="flex items-center gap-2 px-4 py-1.5 bg-indigo-600 text-white rounded-lg font-bold text-[12px] hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200">
          <Activity className="w-3.5 h-3.5" />
          Phân tích
        </button>

        <div className="ml-auto flex items-center gap-2">
           <button 
              onClick={() => handleSelectOverLimit()}
              className="flex items-center gap-2 px-4 py-1.5 bg-orange-50 text-orange-600 rounded-lg font-bold text-[12px] border border-orange-100 hover:bg-orange-100 transition-colors"
              title="Tự động tính và chuyển phần tiền vượt mức vào danh sách chờ"
           >
              <CheckSquare className="w-3.5 h-3.5" />
              Chuyển vượt mức
           </button>
           <button 
              onClick={() => handleFullReset()}
              className="p-1.5 text-slate-400 hover:text-indigo-500 transition-colors bg-slate-100 rounded-lg border border-slate-200" 
              title="Reset về lúc chưa chuyển (Xóa hết lịch sử và trạng thái)"
           >
                <RefreshCw className="w-4 h-4" />
           </button>
        </div>
      </div>

      {/* --- BATCH ACTION BAR --- */}
      {selectedNumbers.size > 0 && (
        <div className="bg-indigo-600 text-white p-3 flex flex-wrap items-center gap-4 animate-in slide-in-from-top-2 z-20 relative shrink-0 shadow-lg border-b border-indigo-700">
             <div className="flex items-center gap-2 pr-4 border-r border-indigo-500">
                 <div className="flex items-center justify-center w-8 h-8 rounded bg-white text-indigo-700 font-black text-sm shadow-sm ring-2 ring-indigo-500">
                     {selectedNumbers.size}
                 </div>
                 <div className="flex flex-col leading-none">
                    <span className="text-[10px] opacity-80 font-medium uppercase tracking-wider">Đã chọn</span>
                    <span className="text-sm font-bold">chuyển nhanh</span>
                 </div>
             </div>
             
             <div className="flex items-center gap-3 flex-1">
                 <div className="relative group shrink-0">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <span className="text-slate-400 font-bold text-xs">$</span>
                    </div>
                    <input 
                        type="text" 
                        value={batchAmountStr}
                        onChange={handleAmountChange}
                        placeholder="Để trống = Chuyển phần dư" 
                        className="pl-7 pr-4 py-2 rounded-lg border-2 border-indigo-400 bg-white text-slate-900 placeholder:text-slate-400 text-xs font-bold focus:outline-none focus:ring-4 focus:ring-indigo-500/30 focus:border-white w-56 shadow-md transition-all"
                    />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                        {!batchAmountStr ? (
                             <span className="text-[10px] text-slate-400 font-semibold"></span>
                        ) : (
                             <span className="text-[10px] text-emerald-600 font-black">đ</span>
                        )}
                    </div>
                 </div>

                 <div className="flex flex-wrap items-center gap-1.5">
                    {QUICK_AMOUNTS.map(qa => (
                        <button
                            key={qa.label}
                            onClick={() => setBatchAmountStr(qa.value)}
                            className={`px-2 py-1.5 rounded text-[10px] font-bold transition-all border ${batchAmountStr === qa.value ? 'bg-white text-indigo-600 border-white shadow-sm' : 'bg-indigo-700 text-indigo-100 border-indigo-500 hover:bg-indigo-500 hover:text-white'}`}
                        >
                            {qa.label}
                        </button>
                    ))}
                 </div>
             </div>

             <div className="flex items-center gap-2 ml-auto">
                <button 
                    onClick={() => handleBatchAction()}
                    className="flex items-center gap-2 px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-lg font-bold text-xs uppercase tracking-wider shadow-lg shadow-emerald-900/20 transition-all active:scale-95 border border-emerald-400"
                 >
                    <Send className="w-3.5 h-3.5" />
                    Xác nhận
                 </button>
                 <button onClick={() => setSelectedNumbers(new Set())} className="text-indigo-200 hover:text-white hover:bg-indigo-700/50 p-2 rounded-lg transition-colors" title="Hủy chọn">
                     <X className="w-5 h-5" />
                 </button>
             </div>
        </div>
      )}

      {/* Table Content */}
      <div className="flex-1 overflow-auto custom-scrollbar relative">
        <table className="w-full text-left text-[13px] border-collapse min-w-[1000px]">
          <thead className="sticky top-0 bg-[#f8fafc] shadow-sm font-bold text-slate-500 uppercase z-10 text-[11px]">
            <tr className="border-b border-slate-200">
              <th className="px-3 py-3 w-10 text-center">#</th>
              <th className="px-3 py-3 w-12 text-center">
                  <input 
                    type="checkbox" 
                    className="rounded border-slate-300 cursor-pointer w-4 h-4 accent-indigo-600"
                    checked={selectedNumbers.size > 0 && selectedNumbers.size === displayData.length}
                    ref={input => {
                        if (input) input.indeterminate = selectedNumbers.size > 0 && selectedNumbers.size < displayData.length;
                    }}
                    onChange={() => toggleSelectAll()}
                  />
              </th>
              <th className="px-3 py-3 w-10 text-center">Tự động</th>
              <th className="px-3 py-3 w-20 text-center">Số</th>
              <th className="px-3 py-3 text-right">Tổng nhận</th>
              <th className="px-3 py-3 text-right text-blue-600">Đã chuyển</th>
              <th className="px-3 py-3 text-right">Ôm thực tế</th>
              <th className="px-3 py-3 text-right text-red-600">Trả thưởng (Dự kiến)</th>
              <th className="px-3 py-3 w-28 text-center">Tỷ lệ rủi ro</th>
              <th className="px-3 py-3 text-right w-32">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {displayData.map((item, index) => (
              <tr key={item.number} className={`${selectedNumbers.has(item.number) ? 'bg-indigo-50' : (item.isOverLimit ? 'bg-red-50/40' : 'hover:bg-slate-50')}`}>
                <td className="px-3 py-2.5 text-center text-slate-400 font-medium text-[11px]">{index + 1}</td>
                <td className="px-3 py-2.5 text-center">
                    <input 
                        type="checkbox" 
                        className="rounded border-slate-300 cursor-pointer w-4 h-4 accent-indigo-600"
                        checked={selectedNumbers.has(item.number)}
                        onChange={() => toggleSelection(item.number)}
                    />
                </td>
                <td className="px-3 py-2.5 text-center">
                     <div className={`w-3 h-3 rounded mx-auto ${item.isOverLimit ? 'bg-slate-800' : 'bg-slate-200'}`}></div>
                </td>
                <td className="px-3 py-2.5 text-center">
                   {/* Clickable Number Cell for Details */}
                  <button 
                    onClick={() => setDetailNumber(item.number)}
                    className={`inline-flex items-center justify-center w-8 h-8 rounded-lg font-bold text-sm border hover:scale-110 transition-transform active:scale-95 shadow-sm ${item.isOverLimit ? 'bg-red-600 text-white border-red-700 shadow-red-200' : 'bg-white text-indigo-600 border-indigo-200 hover:border-indigo-400'}`}
                    title="Bấm để xem chi tiết tin nhắn"
                  >
                    {item.number}
                  </button>
                </td>
                <td className="px-3 py-2.5 text-right text-slate-500 font-medium">{formatCurrency(item.totalAmount)}</td>
                <td className="px-3 py-2.5 text-right text-blue-600 font-bold">{item.transferred > 0 ? formatCurrency(item.transferred) : '-'}</td>
                <td className="px-3 py-2.5 text-right">
                  <p className={`font-black ${item.isOverLimit ? 'text-red-600' : 'text-emerald-700'}`}>{formatCurrency(item.remaining)}</p>
                  {item.pending > 0 && <p className="text-[10px] text-orange-600 font-bold animate-pulse">Chờ: {formatCurrency(item.pending)}</p>}
                </td>
                <td className="px-3 py-2.5 text-right font-bold text-red-600 text-xs">
                  {formatCurrency(item.remaining * RISK_RATE)}
                </td>
                <td className="px-3 py-2.5 text-center">
                  <div className="flex items-center gap-1.5 justify-center">
                    <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden w-16 border border-slate-200">
                      <div className={`h-full transition-all duration-500 ${item.isOverLimit ? 'bg-red-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min(item.percent, 100)}%` }} />
                    </div>
                  </div>
                </td>
                <td className="px-3 py-2.5 text-right">
                  {item.remaining > threshold ? (
                    <button 
                      onClick={() => handleSingleTransfer(item.number, item.suggestedTransfer)}
                      className="w-full bg-[#dc2626] hover:bg-red-700 text-white rounded-md py-1 px-2 shadow-sm transition-all active:scale-95 flex flex-col items-center justify-center"
                    >
                      <span className="text-[10px] font-bold uppercase opacity-90 leading-none mb-0.5">Chuyển</span>
                      <span className="text-[11px] font-black leading-none">{formatCurrency(item.suggestedTransfer)}</span>
                    </button>
                  ) : (
                      <div className="w-full h-8 flex items-center justify-center">
                           <CheckCircle className="w-4 h-4 text-emerald-300" />
                      </div>
                  )}
                </td>
              </tr>
            ))}
             {displayData.length === 0 && (
                <tr>
                    <td colSpan={10} className="px-6 py-12 text-center text-slate-400">
                        Không có dữ liệu số liệu
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Bar */}
      <div className="p-4 bg-[#0f172a] text-white flex items-center justify-between shadow-2xl relative z-20 shrink-0">
        <div className="flex gap-8">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500 p-2 rounded-xl shadow-lg shadow-emerald-500/20"><Zap className="w-4 h-4 text-white" /></div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase leading-tight tracking-wider">Danh sách chờ</p>
              <div className="flex items-baseline gap-2">
                <p className="text-lg font-black text-white">{formatCurrency(metrics.totalPending)}</p>
                <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 border border-slate-700">{metrics.pendingCount} mục</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl shadow-lg ${metrics.minProfit >= 0 ? 'bg-indigo-500 shadow-indigo-500/20' : 'bg-red-500 shadow-red-500/20'}`}><Activity className="w-4 h-4 text-white" /></div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase leading-tight tracking-wider">Lợi nhuận tối thiểu (Min)</p>
              <div className="flex items-center gap-1 group relative">
                <p className={`text-lg font-black ${metrics.minProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{formatCurrency(metrics.minProfit)}</p>
                
                {/* Tooltip trigger */}
                <div className="w-3.5 h-3.5 rounded-full bg-slate-800 flex items-center justify-center text-[8px] text-slate-400 cursor-help border border-slate-700 hover:text-white hover:border-slate-500 transition-colors">
                    <Info className="w-2.5 h-2.5" />
                </div>

                {/* Profit Detailed Tooltip */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 hidden group-hover:block z-50 w-72 bg-white rounded-xl shadow-2xl p-4 text-slate-700 border border-slate-200 animate-in fade-in slide-in-from-bottom-2">
                    <div className="flex items-center gap-2 mb-2 pb-2 border-b border-slate-100">
                        <Activity className="w-4 h-4 text-indigo-600" />
                        <span className="font-bold text-xs uppercase tracking-wide">Kịch bản xấu nhất</span>
                    </div>
                    <div className="space-y-2 text-xs">
                        <div className="flex justify-between">
                            <span>Tổng thu hiện tại:</span>
                            <span className="font-bold">{formatCurrency(baseData.reduce((s, i) => s + i.totalAmount, 0))}</span>
                        </div>
                        <div className="flex justify-between text-red-500">
                            <span>Đã chuyển & Chờ:</span>
                            <span className="font-bold">-{formatCurrency(metrics.totalPending + baseData.reduce((s, i) => s + i.transferred, 0))}</span>
                        </div>
                        <div className="flex justify-between text-orange-600">
                            <span>Rủi ro Max (Trả thưởng):</span>
                            <span className="font-bold">-{formatCurrency(metrics.maxRiskAmount)}</span>
                        </div>
                        <div className="pt-2 border-t border-slate-100 flex justify-between font-bold text-sm">
                            <span>Lợi nhuận Min:</span>
                            <span className={metrics.minProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}>{formatCurrency(metrics.minProfit)}</span>
                        </div>
                    </div>
                    <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white rotate-45 border-b border-r border-slate-200"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button onClick={() => setPendingTransfers({})} className="p-2.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400 transition-colors border border-slate-700" title="Xóa danh sách chờ"><Trash2 className="w-4 h-4" /></button>
          <button 
            onClick={() => handleConfirm()} 
            disabled={metrics.totalPending === 0}
            className="px-5 py-2.5 bg-[#059669] hover:bg-[#047857] rounded-lg font-black text-xs transition-all shadow-lg disabled:opacity-30 disabled:cursor-not-allowed uppercase tracking-wide flex items-center gap-2"
          >
            Copy & Xác nhận <ArrowRightLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* DETAIL MODAL - Show bet list for a number */}
      {detailNumber && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
           <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden border border-slate-200">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-indigo-600 text-white font-black text-xl flex items-center justify-center shadow-lg shadow-indigo-200">
                            {detailNumber}
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-slate-800">Chi tiết cược số {detailNumber}</h3>
                            <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                                <span className="bg-white border border-slate-200 px-1.5 py-0.5 rounded font-medium">{detailRecords.length} vé cược</span>
                                <span className="font-bold text-emerald-600">Tổng: {formatCurrency(detailRecords.reduce((s: number, r) => s + r.amount, 0))}</span>
                            </div>
                        </div>
                    </div>
                    <button onClick={() => setDetailNumber(null)} className="p-2 text-slate-400 hover:bg-slate-200 rounded-full transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                
                {/* Detail Table... Same as before */}
                 <div className="flex-1 overflow-auto custom-scrollbar p-0">
                    <table className="w-full text-left border-collapse">
                        {/* Table Header... Same as before */}
                        <thead className="bg-slate-50 sticky top-0 z-10 text-xs font-bold text-slate-500 uppercase tracking-wider">
                            <tr>
                                <th className="px-4 py-3 border-b border-slate-200">Giờ</th>
                                <th className="px-4 py-3 border-b border-slate-200">Người chơi</th>
                                <th className="px-4 py-3 border-b border-slate-200">Tin nhắn gốc</th>
                                <th className="px-4 py-3 border-b border-slate-200 text-right">Tiền cược</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {detailRecords.map(record => (
                                <tr key={record.id} className="hover:bg-slate-50">
                                    <td className="px-4 py-3 text-slate-500 text-xs whitespace-nowrap">
                                        {record.timestamp.split(' ')[1] || record.timestamp}
                                    </td>
                                    <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">
                                        {record.zaloName}
                                    </td>
                                    <td className="px-4 py-3 text-slate-600 font-mono text-xs break-all max-w-xs">
                                        {record.originalMessage}
                                    </td>
                                    <td className="px-4 py-3 text-right font-bold text-indigo-600">
                                        {formatCurrency(record.amount)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="p-3 bg-slate-50 border-t border-slate-200 text-center">
                    <button onClick={() => setDetailNumber(null)} className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium hover:bg-slate-100 transition-colors">
                        Đóng
                    </button>
                </div>
           </div>
        </div>
      )}

      {/* Analysis Modal... Same as before */}
      {showAnalysis && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
            {/* Analysis content here (unchanged) */}
             <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-600 rounded-lg shadow-sm"><Activity className="w-6 h-6 text-white" /></div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Phân tích Điểm cân bằng & Xác suất</h3>
                  <p className="text-xs text-slate-500">Tối ưu hóa lợi nhuận dựa trên tỉ lệ bao phủ các con số hot</p>
                </div>
              </div>
              <button onClick={() => setShowAnalysis(false)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full transition-colors"><X className="w-6 h-6" /></button>
            </div>
            {/* ... rest of analysis modal */}
            <div className="p-6 overflow-auto custom-scrollbar bg-slate-50/30">
               {/* OPTIMAL RECOMMENDATION CARD */}
               {optimalOption && (
                   <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-6 text-white mb-6 flex items-center justify-between shadow-lg shadow-emerald-600/20">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 mb-1">Kiến nghị: Mốc ôm tối ưu</p>
                        <p className="text-4xl font-black">{formatCurrency(optimalOption.threshold)}</p>
                        <p className="text-xs mt-2 opacity-90">
                            Lãi tối thiểu dự kiến: <span className="font-bold">{formatCurrency(optimalOption.minProfit)}</span>. 
                            Tại mốc này, xác suất thua lỗ là <span className="font-bold bg-white/20 px-1 rounded">{optimalOption.percent}</span>.
                        </p>
                      </div>
                      <button 
                        onClick={() => handleApplyThreshold(optimalOption.threshold)}
                        className="bg-white text-emerald-700 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-50 transition-colors shadow-sm active:scale-95"
                      >
                         <CheckCircle className="w-5 h-5" /> Áp dụng mốc này
                      </button>
                   </div>
               )}

               <table className="w-full text-left text-xs bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                  <thead className="bg-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    <tr>
                      <th className="px-4 py-3 border-b border-slate-200">Mốc ôm</th>
                      <th className="px-4 py-3 border-b border-slate-200">Tiền chuyển (Mất)</th>
                      <th className="px-4 py-3 border-b border-slate-200">Rủi ro nổ (Max)</th>
                      <th className="px-4 py-3 border-b border-slate-200 text-indigo-600">Lãi tối thiểu</th>
                      <th className="px-4 py-3 border-b border-slate-200">Xác suất thua lỗ</th>
                      <th className="px-4 py-3 border-b border-slate-200 text-center">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {analysisData.map((item) => {
                      const isOptimal = optimalOption && item.threshold === optimalOption.threshold;
                      const isSelected = threshold === item.threshold;
                      const isSafe = item.lossProb === 0;
                      
                      return (
                        <tr 
                            key={item.threshold} 
                            onClick={() => handleApplyThreshold(item.threshold)}
                            className={`transition-colors cursor-pointer group ${isSelected ? 'bg-indigo-50 border-l-4 border-l-indigo-500' : 'hover:bg-slate-50'}`}
                        >
                          <td className={`px-4 py-4 font-bold ${isSelected ? 'text-indigo-700' : 'text-slate-800'}`}>
                              {formatCurrency(item.threshold)}
                          </td>
                          <td className="px-4 py-4 text-red-500 font-bold">-{formatCurrency(item.transferCost)}</td>
                          <td className="px-4 py-4 text-orange-500 font-bold">-{formatCurrency(item.maxRisk)}</td>
                          <td className={`px-4 py-4 font-black text-sm ${item.minProfit >= 0 ? 'text-emerald-600' : 'text-indigo-600'}`}>
                              {formatCurrency(item.minProfit)}
                          </td>
                          <td className="px-4 py-4 font-bold">
                             {isSafe ? (
                                <span className="inline-flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full text-[10px] border border-emerald-100">
                                    <ShieldAlert className="w-3 h-3" /> An toàn
                                </span>
                             ) : (
                                <span className="flex items-center gap-1 text-slate-500">
                                    <Zap className="w-3 h-3 text-yellow-500" /> {item.percent}
                                </span>
                             )}
                          </td>
                          <td className="px-4 py-4 text-center">
                             {isOptimal && <span className="inline-block bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded text-[10px] font-bold border border-emerald-200 mr-2">Tối ưu</span>}
                             <button className={`px-3 py-1 rounded text-[10px] font-bold shadow-sm transition-all ${isSelected ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-500 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600'}`}>
                                 {isSelected ? <Check className="w-3 h-3" /> : 'Áp dụng'}
                             </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
               </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};