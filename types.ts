export interface BetRecord {
  id: string;
  zaloName: string;      // Zalo_Name
  originalMessage: string; // Tin nhắn gốc
  group: string;         // Nhóm cược
  type: string;          // Loại cược (DE, LO, etc.)
  number: string;        // Số cược
  amount: number;        // Tiền cược (parsed from string)
  groupName: string;     // Tên nhóm
  date: string;          // Ngày tháng
  timestamp: string;     // Thời gian cược
  status?: 'WIN' | 'LOSE' | 'PENDING'; // Trạng thái thắng thua
}

export interface LotteryResult {
  date: string;
  specialPrize: string; // Giải đặc biệt (đầy đủ)
  loto: string[];       // 27 giải lô (2 số cuối) - dùng để dò Lô/Xiên nhanh
  // Cấu trúc đầy đủ để hiển thị bảng kết quả
  prizes: {
    special: string;
    prize1: string;
    prize2: string[];
    prize3: string[];
    prize4: string[];
    prize5: string[];
    prize6: string[];
    prize7: string[];
  }
}

export interface GroupStat {
  groupName: string;
  totalBets: number;      // Tổng số vé cược
  totalRevenue: number;   // Tổng tiền đánh (Doanh thu)
  totalPayout: number;    // Tổng tiền trả thưởng (Tiền trúng)
  profit: number;         // Lợi nhuận (Doanh thu - Trả thưởng)
}

export interface NumberStat {
  number: string;
  count: number;
  totalAmount: number;
}

export interface StatSummary {
  totalRevenue: number;
  totalBets: number;
  uniquePlayers: number;
  topNumbers: NumberStat[];
  typeDistribution: { name: string; value: number }[];
  dailyTrend: { date: string; amount: number; count: number }[];
  groupStats: GroupStat[]; // Thống kê theo nhóm
  topDeList: NumberStat[]; // Thống kê riêng cho Đề
}

// Cấu trúc lưu tỷ lệ tùy chỉnh: { "Tên Nhóm": { "DE": 70, "LO": 3.5 } }
export type CustomRateConfig = Record<string, Record<string, number>>;

// --- AUTH TYPES ---
export type UserRole = 'ADMIN' | 'USER';

export interface UserAccount {
  username: string;
  password: string; // Trong thực tế nên hash password
  role: UserRole;
  fullName: string;
  createdAt: string;
  isBlocked?: boolean;
}
