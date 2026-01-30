
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  LayoutDashboard, 
  Table as TableIcon, 
  DollarSign, 
  Activity,
  RefreshCw,
  ArrowRightLeft,
  Wallet,
  ScrollText,
  ShieldAlert,
  Menu,
  X,
  Settings,
  LogOut,
  Search,
  BookOpen,
  FileText,
  HelpCircle,
  PlusCircle,
  ShieldCheck,
  ChevronDown,
  Calendar,
  Users,
  Hash,
  Zap,
  Clock
} from 'lucide-react';

import { BetRecord, StatSummary, LotteryResult, GroupStat, NumberStat, CustomRateConfig, UserAccount } from './types';
import { fetchSheetData, parseDateString, checkWinStatus, getWinMultiplier, saveResultsToStorage, loadResultsFromStorage, formatCurrency } from './utils';
import { authUtils } from './utils/authUtils';
import { StatsCard } from './components/StatsCard';
import { DashboardCharts } from './components/Charts';
import { DataTable } from './components/DataTable';
import { GroupStatsTable } from './components/GroupStats';
import { HotDeStats } from './components/HotDeStats';
import { ResultView } from './components/ResultView';
import { GroupRateSettings } from './components/GroupRateSettings';
import { Login } from './components/Login';
import { UserManagement } from './components/UserManagement';
import { LottoSets } from './components/LottoSets';
import { BettingGuide } from './components/BettingGuide';

// Danh sách bộ lọc cố định theo yêu cầu
const APP_FILTER_TYPES = [
  { value: 'all', label: 'Tất cả Loại' },
  { value: 'D', label: 'D (Đề)' },
  { value: 'B', label: 'B (Lô)' },
  { value: 'BC', label: 'BC (3 Càng)' },
  { value: 'X2', label: 'X2 (Xiên 2)' },
  { value: 'X3', label: 'X3 (Xiên 3)' },
  { value: 'X4', label: 'X4 (Xiên 4)' },
];

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'risk' | 'results' | 'sets' | 'table' | 'guide' | 'manual' | 'users'>('dashboard');
  const [data, setData] = useState<BetRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [lotteryResults] = useState<Map<string, LotteryResult>>(() => loadResultsFromStorage());
  const [selectedDate, setSelectedDate] = useState<string>(''); 
  const [selectedGroup, setSelectedGroup] = useState<string>('all');
  const [selectedCode, setSelectedCode] = useState<string>('all'); 
  const [selectedPlayer, setSelectedPlayer] = useState<string>('all');
  const [refreshInterval, setRefreshInterval] = useState<number>(0); 
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const [customRates, setCustomRates] = useState<CustomRateConfig>(() => JSON.parse(localStorage.getItem('custom_rates_config') || '{}'));
  const [showRateSettings, setShowRateSettings] = useState(false);
  
  // Khởi tạo transferredData từ localStorage
  const [transferredData, setTransferredData] = useState<Record<string, number>>(() => {
    try {
      return JSON.parse(localStorage.getItem('transferred_data') || '{}');
    } catch {
      return {};
    }
  });

  // Tự động lưu transferredData vào localStorage mỗi khi có thay đổi
  useEffect(() => {
    localStorage.setItem('transferred_data', JSON.stringify(transferredData));
  }, [transferredData]);

  useEffect(() => {
    const user = authUtils.getCurrentUser();
    if (user) setCurrentUser(user);
    else setLoading(false);
  }, []);

  const loadData = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const records = await fetchSheetData();
      setData(records);
      setError(null);
      setLastUpdated(new Date());
    } catch (err) {
      setError("Lỗi kết nối dữ liệu.");
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => { loadData(); }, [loadData]);

  // Logic Tự động làm mới
  useEffect(() => {
    if (refreshInterval === 0) return;

    const intervalId = setInterval(() => {
      loadData();
    }, refreshInterval);

    return () => clearInterval(intervalId);
  }, [refreshInterval, loadData]);

  // Tạo danh sách ngày duy nhất và sắp xếp giảm dần (Mới nhất lên đầu)
  const availableDates: string[] = useMemo(() => {
    const datePattern = /^\d{2}\/\d{2}\/\d{4}$/;
    const uniqueDates = new Set(
        data.map(d => d.date).filter(d => !!d && datePattern.test(d))
    );
    return Array.from(uniqueDates).sort((a: string, b: string) => {
        const dateA = parseDateString(a);
        const dateB = parseDateString(b);
        return (dateB?.getTime() || 0) - (dateA?.getTime() || 0);
    });
  }, [data]);

  useEffect(() => {
    if (availableDates.length > 0) {
        if (!selectedDate || !availableDates.includes(selectedDate)) {
            setSelectedDate(availableDates[0]);
        }
    }
  }, [availableDates, selectedDate]);

  const filteredData = useMemo(() => {
    let res = data;
    if (selectedDate) res = res.filter(d => d.date === selectedDate);
    if (selectedGroup !== 'all') res = res.filter(d => d.groupName === selectedGroup);
    
    // Logic lọc thông minh theo loại cược (D, B, BC, X2...)
    if (selectedCode !== 'all') {
       res = res.filter(d => {
           const t = d.type.toUpperCase();
           switch (selectedCode) {
               case 'D': return ['D', 'DE', 'DB', 'DAU', 'DUOI'].includes(t) || t.includes('DE');
               case 'B': return ['B', 'LO', 'BL'].includes(t) || t.includes('LO');
               case 'BC': return ['BC', '3C'].includes(t);
               case 'X2': return ['X2', 'XIEN2'].includes(t);
               case 'X3': return ['X3', 'XIEN3'].includes(t);
               case 'X4': return ['X4', 'XIEN4'].includes(t);
               default: return t === selectedCode;
           }
       });
    }

    if (selectedPlayer !== 'all') res = res.filter(d => d.zaloName === selectedPlayer);
    
    return res.map(r => ({ ...r, status: checkWinStatus(r, lotteryResults.get(r.date) || null) }));
  }, [data, selectedDate, selectedGroup, selectedCode, selectedPlayer, lotteryResults]);

  const stats: StatSummary = useMemo(() => {
    const totalRevenue = filteredData.reduce((s, i) => s + i.amount, 0);
    const groupMap = new Map<string, GroupStat>();
    const numMap = new Map<string, NumberStat>();

    filteredData.forEach(item => {
      const g = groupMap.get(item.groupName || 'Khác') || { 
        groupName: item.groupName || 'Khác', 
        totalBets: 0, 
        totalRevenue: 0, 
        totalPayout: 0, 
        commission: 0, 
        profit: 0 
      };
      g.totalBets++;
      g.totalRevenue += item.amount;
      if (item.status === 'WIN') g.totalPayout += item.amount * getWinMultiplier(item.type, item.groupName, customRates);
      
      const comm = (g as any).commission !== undefined ? (g as any).commission : (g.totalRevenue * 0.007);
      if ((g as any).commission === undefined) {
         (g as any).commission = comm;
         g.profit = g.totalRevenue - g.totalPayout - comm;
      }
      groupMap.set(g.groupName, g);

      const n = numMap.get(item.number) || { number: item.number, count: 0, totalAmount: 0 };
      n.count++;
      n.totalAmount += item.amount;
      numMap.set(n.number, n);
    });

    const topNumbers = Array.from(numMap.values()).sort((a, b) => b.totalAmount - a.totalAmount);

    return {
      totalRevenue, totalBets: filteredData.length, uniquePlayers: new Set(filteredData.map(d => d.zaloName)).size,
      topNumbers: topNumbers.slice(0, 10),
      groupStats: Array.from(groupMap.values()),
      typeDistribution: [], dailyTrend: [], 
      topDeList: topNumbers.filter(n => n.number.length === 2)
    };
  }, [filteredData, customRates]);

  const totalTransferred = useMemo(() => {
    const currentNumbers = new Set(filteredData.map(d => d.number));
    return Object.entries(transferredData).reduce((sum: number, [num, amt]) => currentNumbers.has(num) ? sum + (amt as number) : sum, 0);
  }, [transferredData, filteredData]);

  const netRevenue = stats.totalRevenue - totalTransferred;

  const NavItem = ({ id, icon: Icon, label }: { id: any, icon: any, label: string }) => (
    <button 
      onClick={() => { setActiveTab(id); setIsSidebarOpen(false); }} 
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === id ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-600/30' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
    >
      <Icon className="w-5 h-5" />
      <span className="font-medium text-sm">{label}</span>
    </button>
  );

  if (!currentUser) return <Login onLoginSuccess={u => { setCurrentUser(u); loadData(); }} />;
  const isFixedLayout = ['table', 'risk', 'sets'].includes(activeTab);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#f8fafc]">
      {showRateSettings && <GroupRateSettings groups={Array.from(new Set(data.map(d => d.groupName)))} currentRates={customRates} onSave={setCustomRates} onClose={() => setShowRateSettings(false)} />}
      
      <aside className={`fixed md:static inset-y-0 left-0 z-40 bg-[#0f172a] text-white w-64 flex flex-col transition-transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 border-r border-slate-800 shadow-2xl`}>
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="bg-emerald-500 p-2 rounded-lg shadow-lg shadow-emerald-500/20">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight leading-none">Sodobo AI</h1>
            <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold tracking-widest">Realtime Analytics</p>
          </div>
        </div>

        <div className="p-4 flex items-center gap-3 bg-slate-900/50 my-4 mx-2 rounded-xl border border-slate-800/50">
          <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30 text-emerald-500 font-bold">A</div>
          <div className="overflow-hidden">
            <p className="text-sm font-bold truncate">{currentUser.fullName}</p>
            <p className="text-[10px] text-emerald-400 font-bold uppercase">{currentUser.role}</p>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto custom-scrollbar">
          <NavItem id="dashboard" icon={LayoutDashboard} label="Tổng quan" />
          <NavItem id="risk" icon={ShieldAlert} label="Quản lý Rủi ro" />
          <NavItem id="results" icon={ScrollText} label="Kết quả Xổ Số" />
          <NavItem id="sets" icon={BookOpen} label="Tra cứu Giàn" />
          <NavItem id="table" icon={FileText} label="Dữ liệu chi tiết" />
          <NavItem id="guide" icon={HelpCircle} label="Hướng dẫn" />
          <NavItem id="manual" icon={PlusCircle} label="Nhập thủ công" />
          
          <div className="pt-6 pb-2 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Admin</div>
          <NavItem id="users" icon={ShieldCheck} label="Quản lý Tài khoản" />
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-4">
          <div className="p-3 bg-emerald-500/5 rounded-xl border border-emerald-500/10">
            <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Trạng thái kết nối</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-xs text-emerald-500 font-bold">Đã kết nối</span>
            </div>
          </div>
          <button onClick={() => { authUtils.logout(); setCurrentUser(null); }} className="w-full flex items-center gap-3 text-slate-400 hover:text-white px-4 py-2 transition-colors"><LogOut className="w-4 h-4" /> <span className="text-sm font-medium">Đăng xuất</span></button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 shrink-0 z-30">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="md:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg"><Menu /></button>
            <h2 className="text-lg font-bold text-slate-800 capitalize">{activeTab === 'dashboard' ? 'Bảng điều khiển' : activeTab === 'risk' ? 'Quản lý Rủi ro Đề' : activeTab === 'sets' ? 'Tra cứu Giàn Đề' : activeTab === 'table' ? 'Chi tiết Cược' : activeTab === 'guide' ? 'Hướng dẫn' : activeTab}</h2>
            <button onClick={() => setShowRateSettings(true)} className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-lg transition-colors"><Settings className="w-5 h-5" /></button>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden lg:flex items-center gap-2 bg-slate-50 p-1 rounded-xl border border-slate-200">
               <div className="flex items-center gap-1.5 px-3 py-1.5 border-r border-slate-200">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <select value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="bg-transparent border-none text-[13px] font-bold text-slate-700 focus:ring-0 cursor-pointer outline-none">
                    {availableDates.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
               </div>
               <div className="flex items-center gap-1.5 px-3 py-1.5 border-r border-slate-200">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <select value={selectedGroup} onChange={e => setSelectedGroup(e.target.value)} className="bg-transparent border-none text-[13px] font-bold text-slate-700 focus:ring-0 cursor-pointer outline-none">
                    <option value="all">Tất cả Nhóm</option>
                    {Array.from(new Set(data.map(d => d.groupName))).map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
               </div>
               
               {/* Updated Filter Types: D, B, BC, X2... */}
               <div className="flex items-center gap-1.5 px-3 py-1.5 border-r border-slate-200">
                  <Hash className="w-3.5 h-3.5 text-slate-400" />
                  <select value={selectedCode} onChange={e => setSelectedCode(e.target.value)} className="bg-transparent border-none text-[13px] font-bold text-slate-700 focus:ring-0 cursor-pointer outline-none max-w-[120px]">
                    {APP_FILTER_TYPES.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
               </div>
               
               <div className="flex items-center gap-1.5 px-3 py-1.5">
                  <RefreshCw className={`w-3.5 h-3.5 text-slate-400 ${refreshInterval > 0 ? 'animate-spin text-emerald-500' : ''}`} />
                  <select 
                    value={refreshInterval} 
                    onChange={e => setRefreshInterval(Number(e.target.value))} 
                    className="bg-transparent border-none text-[13px] font-bold text-slate-700 focus:ring-0 cursor-pointer outline-none"
                  >
                    <option value={0}>Làm mới: Tắt</option>
                    <option value={10000}>Mỗi 10 giây</option>
                    <option value={30000}>Mỗi 30 giây</option>
                    <option value={60000}>Mỗi 1 phút</option>
                  </select>
               </div>
            </div>
            
            <button onClick={loadData} className="flex flex-col items-center justify-center px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100 hover:bg-emerald-100 transition-all shadow-sm min-w-[90px]">
              <div className="flex items-center gap-1.5 font-bold text-[13px]">
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  Cập nhật
              </div>
              <div className="text-[9px] text-emerald-500/80 font-medium flex items-center gap-1">
                 <Clock className="w-2.5 h-2.5" />
                 {lastUpdated.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </div>
            </button>
          </div>
        </header>

        <div className={`flex-1 ${isFixedLayout ? 'overflow-hidden' : 'overflow-y-auto'} p-6 bg-[#f8fafc] custom-scrollbar`}>
          {activeTab === 'dashboard' && (
            <div className="space-y-6 max-w-[1600px] mx-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard title="Tiền Giữ (Ôm)" value={formatCurrency(netRevenue)} subValue="Doanh thu thực tế" icon={Wallet} colorClass="bg-emerald-500 shadow-emerald-500/20" />
                <StatsCard title="Tiền Đã Chuyển" value={formatCurrency(totalTransferred)} subValue="0 số chuyển" icon={ArrowRightLeft} colorClass="bg-indigo-500 shadow-indigo-500/20" />
                <StatsCard title="Tổng Tiền Nhận" value={formatCurrency(stats.totalRevenue)} subValue={`${stats.totalBets} vé cược`} icon={DollarSign} colorClass="bg-slate-600 shadow-slate-500/20" />
                <StatsCard title="Số Hot nhất" value={stats.topNumbers[0]?.number || '--'} subValue={`${stats.topNumbers[0]?.count || 0} lần cược`} icon={Activity} colorClass="bg-orange-500 shadow-orange-500/20" />
              </div>
              
              <DashboardCharts stats={stats} />
              <GroupStatsTable stats={stats.groupStats} onViewDetails={() => setActiveTab('table')} />
            </div>
          )}

          {activeTab === 'risk' && (
            <HotDeStats 
              rawBets={filteredData} 
              transferredData={transferredData} 
              onBatchTransfer={items => setTransferredData(prev => {
                const next = {...prev};
                items.forEach(i => next[i.number] = (next[i.number] || 0) + i.amount);
                return next;
              })}
              onReset={() => {
                if(window.confirm('Xóa sạch dữ liệu đã chuyển?')) {
                    setTransferredData({});
                }
              }}
            />
          )}

          {activeTab === 'table' && <DataTable data={filteredData} customRates={customRates} />}
          {activeTab === 'results' && <ResultView result={lotteryResults.get(selectedDate) || null} dateStr={selectedDate} onRefresh={() => {}} />}
          {activeTab === 'sets' && <LottoSets />}
          {activeTab === 'guide' && <BettingGuide />}
          
          {activeTab === 'manual' && (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <PlusCircle className="w-16 h-16 mb-4 opacity-20" />
                <h3 className="text-lg font-medium">Chức năng đang phát triển</h3>
                <p>Vui lòng quay lại sau.</p>
            </div>
          )}

          {activeTab === 'users' && currentUser.role === 'ADMIN' && <UserManagement onClose={() => setActiveTab('dashboard')} />}
        </div>
      </main>
    </div>
  );
};

export default App;
